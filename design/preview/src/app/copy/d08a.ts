// D08, first part: the notification center, its settings, a notice over an open screen, the landing of a link from a message,
// the export of a receipt, and every email. A state is said with the words of deal.ts in every channel.
// Every name, address, amount and moment is fictional.
import { SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { at } from '../wire';
import { ORG, PEOPLE, TRACE, frame as shell, standard as shared, when } from './common';
import { HOTEL_LIMIT, IDS, ITEMS, deal, mark, plain, type State } from './deal';

const FROM = 'PactLatch <notify@pactlatch.example>';
const ALEX = 'alex@fernhill.example';
const IDRIS = 'idris@fernhill.example';
const NOOR = 'noor@fernhill.example';
const LINK = 'https://pactlatch.example/l/lnk_8q2v5n';
const FILE = `receipt-${IDS.receipt}.json`;
// What the record of the airline shows in the mismatch scene, in minor units of EUR.
const OBSERVED = 21300;

type Note = Extract<Block, { kind: 'notes' }>['items'][number];
interface Letter {
  subject: string;
  preheader: string;
  head: string;
  paras: string[];
  rows?: [string, string][];
  open: [text: string, href: string, url?: string];
  why: string;
  to?: string;
  // The second line of the foot, when the link is not the usual one.
  link?: string;
}

const words = (locale: Locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const once = x(
    'The link opens the page only after you sign in. It works once, for 24 hours. Nothing can be approved from this email.',
    'Ссылка открывает страницу только после входа. Она действует один раз, 24 часа. Из письма ничего нельзя одобрить.',
    'Saite atver lapu tikai pēc pierakstīšanās. Tā darbojas vienreiz, 24 stundas. No vēstules neko nevar apstiprināt.',
  );
  return {
    d,
    m: when(locale),
    day: (n: number, time: string) => x(`${n} Dec 2026, ${time} EET`, `${n} декабря 2026, ${time} EET`, `2026. gada ${n}. decembrī, ${time} EET`),
    limit: money(airline.limit, locale),
    atlas: x(`${agent.name}, instance Laptop`, `${agent.name}, экземпляр «Ноутбук»`, `${agent.name}, eksemplārs «Klēpjdators»`),
    recipient: `${d.recipient.name}, ${d.recipient.domain}`,
    total: x(`${d.now}, every fee included`, `${d.now}, все сборы включены`, `${d.now}, visas nodevas iekļautas`),
    cabinet: x('In the cabinet', 'В кабинете', 'Kabinetā'),
    email: x('Email', 'Почта', 'E-pasts'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    org: x('Organization', 'Организация', 'Organizācija'),
    env: x('Environment', 'Среда', 'Vide'),
    test: x('Test', 'Тестовая', 'Testa'),
    receipt: x('Receipt', 'Квитанция', 'Kvīts'),
    operation: x('Operation', 'Операция', 'Operācija'),
    sent: x('Sent', 'Отправлено', 'Nosūtīts'),
    observed: x('Observed', 'Наблюдалось', 'Novērots'),
    decided: x('Decided', 'Решено', 'Izlemts'),
    until: x('Valid until', 'Действует до', 'Derīgs līdz'),
    none: x('None', 'Нет', 'Nav'),
    prefs: x('Notification settings', 'Настройки уведомлений', 'Paziņojumu iestatījumi'),
    fix: x('To get email again', 'Чтобы письма приходили снова', 'Lai e-pasts atkal pienāktu'),
    fixHow: x(
      `Correct the address at your identity provider, id.${ORG.domain}, and sign in again.`,
      `Исправьте адрес у вашего поставщика идентификации, id.${ORG.domain}, и войдите заново.`,
      `Izlabojiet adresi pie sava identitātes nodrošinātāja, id.${ORG.domain}, un pierakstieties vēlreiz.`,
    ),
    instead: x('Not used instead', 'Вместо этого не используется', 'Tā vietā netiek izmantots'),
    silent: x('Phone calls, voice codes, sounds', 'Звонки, голосовые коды, звуки', 'Zvani, balss kodi, skaņas'),
    recall: x('A downloaded copy cannot be recalled.', 'Скачанную копию отозвать нельзя.', 'Lejupielādētu kopiju nevar atsaukt.'),
    protectedPage: x(
      'You decide on a protected page after you sign in. You can approve, refuse or ask for other terms there.',
      'Решение принимается на защищённой странице после входа. Там можно одобрить, отказать или попросить другие условия.',
      'Lēmumu pieņemat aizsargātā lapā pēc pierakstīšanās. Tur varat apstiprināt, atteikt vai lūgt citus noteikumus.',
    ),
    open: {
      decision: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu'),
      terms: x('Open the new terms', 'Открыть новые условия', 'Atvērt jaunos noteikumus'),
      result: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'),
      grant: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'),
      revocation: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukumu'),
      console: x('Open in the console', 'Открыть в консоли', 'Atvērt konsolē'),
    },
    why: {
      owner: x('You get this message because you own the agent Atlas.', 'Вы получили это письмо, потому что вы владелец агента Atlas.', 'Jūs saņēmāt šo vēstuli, jo esat aģenta Atlas īpašnieks.'),
      member: x(`You get this message because you are a member of ${ORG.name}.`, `Вы получили это письмо как участник ${ORG.name}.`, `Jūs saņēmāt šo vēstuli kā ${ORG.name} dalībnieks.`),
      admin: x(`You get this message because you are an administrator of ${ORG.name}.`, `Вы получили это письмо как администратор ${ORG.name}.`, `Jūs saņēmāt šo vēstuli kā ${ORG.name} administrators.`),
      ops: x(`You get this message because you are on duty for the operations of ${ORG.name}.`, `Вы получили это письмо как дежурный по операциям ${ORG.name}.`, `Jūs saņēmāt šo vēstuli kā ${ORG.name} operāciju dežurants.`),
      security: x('You get this message because security notices cannot be switched off.', 'Вы получили это письмо, потому что уведомления о безопасности нельзя отключить.', 'Jūs saņēmāt šo vēstuli, jo drošības paziņojumus nevar izslēgt.'),
    },
    // One row of an email for one of the facts a result keeps apart: the word, then the stable code.
    row: {
      action: (state: State): [string, string] => [d.axes.action, plain(state)],
      check: (state: State): [string, string] => [d.axes.check, plain(state)],
      delivery: (state: State): [string, string] => [d.axes.delivery, plain(state)],
    },
    letter: (title: string, lead: string, l: Letter): AppSpec => ({
      title,
      lead,
      blocks: [{ kind: 'mail', from: FROM, to: l.to ?? ALEX, subject: l.subject, preheader: l.preheader, head: l.head, paras: l.paras, rows: l.rows, action: { text: l.open[0], href: l.open[1], url: l.open[2] ?? LINK }, foot: [l.why, l.link ?? once] }],
    }),
  };
};

const inbox: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const title = x('Notifications', 'Уведомления', 'Paziņojumi');
  const fresh = x('New', 'Новое', 'Jauns');
  const showAll = x('Show all', 'Показать все', 'Rādīt visus');
  const list = (items: Note[]): Block => ({ kind: 'notes', label: title, items });
  const done = `${d.what}: ${d.action.committed.text}`;
  const asked = `${d.action.awaiting_approval.text}: ${d.what}`;
  const signin = x('New sign-in: Phone, Riga', 'Новый вход: Телефон, Рига', 'Jauna pierakstīšanās: Tālrunis, Rīga');
  const result = (href: string, unread?: string): Note => ({ title: done, text: `${d.recipient.name}, ${d.now}. ${d.axes.check}: ${d.check.match.text}.`, time: d.at.observed, unread, href });
  const ticket = (unread?: string): Note => ({
    title: `${d.items.flight}: ${d.stages.issued.text}`,
    text: x(
      `Source: ${d.stages.record.ticket}. A fact apart from the booking and from the payment.`,
      `Источник: ${d.stages.record.ticket}. Это отдельный факт: не бронирование и не оплата.`,
      `Avots: ${d.stages.record.ticket}. Atsevišķs fakts: ne rezervācija, ne maksājums.`,
    ),
    time: d.at.issued,
    unread,
  });
  const device = (unread?: string): Note => ({
    title: signin,
    text: x('Your cabinet, through your identity provider.', 'Ваш кабинет, через вашего поставщика идентификации.', 'Jūsu kabinets, caur jūsu identitātes nodrošinātāju.'),
    time: m.yesterday,
    unread,
  });
  const changed: Note = {
    title: x('Terms of the flight offer changed', 'Условия предложения по рейсу изменились', 'Lidojuma piedāvājuma noteikumi mainījās'),
    text: x(`${d.recipient.name}: total ${d.now} instead of ${d.agreed}. Nothing was charged.`, `${d.recipient.name}: итого ${d.now} вместо ${d.agreed}. Ничего не списано.`, `${d.recipient.name}: kopā ${d.now}, nevis ${d.agreed}. Nekas nav iekasēts.`),
    time: d.at.changed,
  };
  const registered: Note = {
    title: x('Atlas registered', 'Atlas зарегистрирован', 'Atlas reģistrēts'),
    text: x('It had no access anywhere at that moment.', 'В тот момент доступа у него не было никуда.', 'Tobrīd tam nekur nebija piekļuves.'),
    time: m.registered,
  };
  const states: Record<string, () => AppSpec> = {
    unread: () => ({
      title,
      lead: x(
        '3 unread, the newest first. Each names the event, its object and the time.',
        '3 непрочитанных, сначала новые. В каждом названы событие, объект и время.',
        '3 nelasīti, jaunākie vispirms. Katrā nosaukts notikums, objekts un laiks.',
      ),
      blocks: [list([ticket(fresh), result(w.to('open'), fresh), device(fresh)])],
      acts: { all: showAll },
    }),
    all: () => ({
      title,
      lead: x(
        '5 notifications, 3 of them unread. Reading one changes nothing in what it reports.',
        '5 уведомлений, из них 3 непрочитанных. Прочтение ничего не меняет в том, о чём уведомление сообщает.',
        '5 paziņojumi, no tiem 3 nelasīti. Izlasīšana nemaina to, par ko paziņojums ziņo.',
      ),
      blocks: [list([ticket(fresh), result(w.to('open'), fresh), changed, device(fresh), registered])],
      extra: [
        { text: x('Show unread only', 'Только непрочитанные', 'Tikai nelasītos'), href: w.state('unread'), kind: 'quiet' },
        { text: x('Delivery by channel', 'Доставка по каналам', 'Piegāde pa kanāliem'), href: w.state('delivery'), kind: 'quiet' },
      ],
    }),
    decision: () => ({
      title,
      lead: x(
        'One entry needs your decision and stands first. It opens the protected form: nothing is approved from this list.',
        'Одна запись требует вашего решения и стоит первой. Она открывает защищённую форму: из этого списка ничего не одобряется.',
        'Viens ieraksts prasa jūsu lēmumu un ir pirmais. Tas atver aizsargāto veidlapu: no šī saraksta nekas netiek apstiprināts.',
      ),
      blocks: [
        list([
          {
            title: asked,
            text: x(`${d.recipient.name}, ${t.total}. Decide by ${d.at.decideBy}.`, `${d.recipient.name}, ${t.total}. Решить до ${d.at.decideBy}.`, `${d.recipient.name}, ${t.total}. Lēmuma termiņš: ${d.at.decideBy}.`),
            time: d.at.changed,
            unread: fresh,
            href: w.to('open'),
          },
          device(),
          registered,
        ]),
      ],
    }),
    grouped: () => ({
      title,
      lead: x(
        'Three retries of one delivery are one entry. The count says how many events it stands for.',
        'Три повтора одной доставки — это одна запись. Счётчик говорит, сколько событий за ней стоит.',
        'Trīs vienas piegādes atkārtojumi ir viens ieraksts. Skaitītājs pasaka, cik notikumu aiz tā ir.',
      ),
      blocks: [
        list([
          {
            title: x('Delivery of the receipt retried', 'Доставка квитанции повторялась', 'Kvīts piegāde atkārtota'),
            count: x('3 events', '3 события', '3 notikumi'),
            text: x(
              `${d.what}, ${d.recipient.name}. The last attempt: ${d.delivery.acknowledged.text}. The operation ran once.`,
              `${d.what}, ${d.recipient.name}. Последняя попытка: ${d.delivery.acknowledged.text}. Операция выполнена один раз.`,
              `${d.what}, ${d.recipient.name}. Pēdējais mēģinājums: ${d.delivery.acknowledged.text}. Operācija izpildīta vienreiz.`,
            ),
            time: d.at.acked,
            unread: fresh,
            href: w.to('open'),
          },
          ticket(fresh),
          device(),
        ]),
      ],
    }),
    delivery: () => ({
      title,
      lead: x(
        'Delivery says whether a notification reached a channel. It never changes what happened in the operation.',
        'Доставка говорит, дошло ли уведомление до канала. Она не меняет того, что произошло в операции.',
        'Piegāde pasaka, vai paziņojums sasniedza kanālu. Tā nemaina to, kas notika operācijā.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('3 notifications, the status in each channel', '3 уведомления, статус в каждом канале', '3 paziņojumi, statuss katrā kanālā'),
          head: [x('Notification', 'Уведомление', 'Paziņojums'), t.cabinet, t.email, 'Webhook'],
          rows: [
            { cells: [{ text: asked, note: d.at.changed }, mark(d.delivery.acknowledged), mark(d.delivery.sent_unconfirmed), mark(d.delivery.not_required)] },
            { cells: [{ text: done, note: d.at.observed }, mark(d.delivery.acknowledged), mark(d.delivery.sent_unconfirmed), mark(d.delivery.retry_wait)] },
            { cells: [{ text: signin, note: m.yesterday }, mark(d.delivery.acknowledged), mark(d.delivery.dead_letter), mark(d.delivery.not_required)] },
          ],
        },
        {
          kind: 'text',
          text: x(
            'A mail program sends no acknowledgement, so an email is never shown as acknowledged.',
            'Почтовая программа не присылает подтверждения, поэтому письмо никогда не показано как подтверждённое.',
            'Pasta programma nesūta apstiprinājumu, tāpēc vēstule nekad netiek rādīta kā apstiprināta.',
          ),
        },
      ],
      acts: { prefs: t.prefs },
    }),
    'filtered-empty': () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('Nothing matches the filter', 'Под фильтр ничего не подходит', 'Filtram nekas neatbilst'),
          text: x(
            'The filter is: access and grants, unread only. No notification was deleted.',
            'Фильтр: доступ и поручения, только непрочитанные. Ни одно уведомление не удалено.',
            'Filtrs: piekļuve un pilnvarojumi, tikai nelasītie. Neviens paziņojums nav dzēsts.',
          ),
          links: [w.link('all', showAll)],
        },
      ],
    }),
    empty: () => ({
      title,
      blocks: [
        {
          kind: 'empty',
          title: x('No notifications', 'Уведомлений нет', 'Paziņojumu nav'),
          text: x(
            'That is a complete answer: nothing waits for you. A decision that needs you will stand first here.',
            'Это полный ответ: вас ничего не ждёт. Решение, которое потребуется от вас, встанет здесь первым.',
            'Tā ir pilnīga atbilde: jūs nekas negaida. Lēmums, kas būs vajadzīgs no jums, šeit būs pirmais.',
          ),
        },
      ],
      extra: [{ text: t.prefs, href: at(locale, 'D08-NOTIF-PREFS/default'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

const prefs: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const title = t.prefs;
  const both = x('Cabinet and email', 'Кабинет и письмо', 'Kabinets un e-pasts');
  const app = x('Cabinet only', 'Только кабинет', 'Tikai kabinets');
  const options: [string, string][] = [['both', both], ['app', app]];
  const kinds = {
    decision: x('A decision is needed', 'Нужно решение', 'Vajadzīgs lēmums'),
    result: x('Result of an operation', 'Результат операции', 'Operācijas rezultāts'),
    access: x('Access and grants', 'Доступ и поручения', 'Piekļuve un pilnvarojumi'),
    security: x('Security', 'Безопасность', 'Drošība'),
  };
  const noSound = x(
    'There are no phone calls, no voice codes and no sounds. Every notification is text.',
    'Нет ни звонков, ни голосовых кодов, ни звуков. Каждое уведомление приходит текстом.',
    'Nav ne zvanu, ne balss kodu, ne skaņu. Katrs paziņojums ir teksts.',
  );
  const address = x('Email address', 'Адрес почты', 'E-pasta adrese');
  const states: Record<string, () => AppSpec> = {
    default: () => ({
      title,
      lead: x(
        'Choose where each kind of event reaches you. The cabinet always shows all of them.',
        'Выберите, куда приходит каждый вид событий. В кабинете всегда видны все.',
        'Izvēlieties, kur jūs sasniedz katrs notikumu veids. Kabinetā vienmēr redzami visi.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('save'),
          submit: x('Save', 'Сохранить', 'Saglabāt'),
          note: noSound,
          fields: [
            { name: 'decision', label: kinds.decision, options, value: 'both', hint: x('An action waits for you, or its terms changed.', 'Действие ждёт вас, либо его условия изменились.', 'Darbība gaida jūs, vai mainījās tās noteikumi.') },
            {
              name: 'result',
              label: kinds.result,
              options,
              value: 'both',
              hint: x(
                'What became of an action you decided on, also when the outcome is not known yet.',
                'Что стало с действием, по которому вы решили, в том числе когда исход пока неизвестен.',
                'Kas notika ar darbību, par kuru izlēmāt, arī tad, ja iznākums vēl nav zināms.',
              ),
            },
            {
              name: 'access',
              label: kinds.access,
              options,
              value: 'app',
              hint: x(
                'A service was connected, or a grant was given, nearly used, expired or revoked.',
                'Подключён сервис либо поручение выдано, почти исчерпано, истекло или отозвано.',
                'Pievienots pakalpojums vai pilnvarojums piešķirts, gandrīz iztērēts, beidzies vai atsaukts.',
              ),
            },
            {
              name: 'security',
              label: kinds.security,
              value: both,
              readonly: true,
              hint: x(
                'Set by PactLatch and cannot be switched off: a new sign-in, a recovery, a rotated key.',
                'Задано PactLatch и не отключается: новый вход, восстановление, замена ключа.',
                'Iestatījis PactLatch, un to nevar izslēgt: jauna pierakstīšanās, atjaunošana, atslēgas nomaiņa.',
              ),
            },
            { name: 'address', label: address, value: ALEX, readonly: true, hint: x('Taken from your sign-in.', 'Взят из вашего входа.', 'Ņemta no jūsu pierakstīšanās.') },
          ],
        },
      ],
    }),
    saved: () => ({
      title,
      top: [
        {
          kind: 'notice',
          title: x('The settings are saved', 'Настройки сохранены', 'Iestatījumi ir saglabāti'),
          text: x(
            `Saved on ${m.now}. They apply from now on: earlier notifications are not sent again.`,
            `Сохранено ${m.now}. Они действуют с этого момента: прежние уведомления повторно не отправляются.`,
            `Saglabāts ${m.now}. Tie ir spēkā no šī brīža: iepriekšējie paziņojumi netiek sūtīti atkārtoti.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [kinds.decision, both],
            [kinds.result, both],
            [kinds.access, app],
            [kinds.security, [both, x('Cannot be switched off', 'Нельзя отключить', 'Nevar izslēgt')]],
            [address, ALEX],
          ],
        },
        { kind: 'text', text: noSound },
      ],
      acts: { back: x('Change the settings', 'Изменить настройки', 'Mainīt iestatījumus') },
    }),
    'email-problem': () => ({
      title,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('Email is not being delivered', 'Письма не доставляются', 'E-pasts netiek piegādāts'),
          text: x(
            `${ALEX} rejected a message for good on ${m.earlier}, so email to it is paused. Every notification still arrives in the cabinet, and none was lost.`,
            `Адрес ${ALEX} окончательно отклонил письмо ${m.earlier}, поэтому отправка писем на него приостановлена. Все уведомления по-прежнему приходят в кабинет, ни одно не потеряно.`,
            `Adrese ${ALEX} ${m.earlier} neatgriezeniski noraidīja vēstuli, tāpēc e-pasta sūtīšana uz to ir apturēta. Visi paziņojumi joprojām pienāk kabinetā, neviens nav zudis.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.email, mark(d.delivery.dead_letter)],
            [t.cabinet, [mark(d.delivery.acknowledged), x('All four kinds of event', 'Все четыре вида событий', 'Visi četri notikumu veidi')]],
            [address, ALEX],
            [t.fix, t.fixHow],
            [t.instead, t.silent],
          ],
        },
      ],
      acts: { back: x('Back to the settings', 'К настройкам', 'Atpakaļ uz iestatījumiem') },
    }),
  };
  return states[state]?.();
};

const live: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d } = t;
  const title = x('A notice over an open page', 'Уведомление поверх открытой страницы', 'Paziņojums virs atvērtas lapas');
  const quiet = x(
    'The notice is said as text, makes no sound and does not move the focus.',
    'Уведомление передано текстом, без звука, и фокус остаётся на месте.',
    'Paziņojums ir pateikts tekstā, bez skaņas, un fokuss paliek savā vietā.',
  );
  const offer = `${d.what}, ${d.recipient.name}`;
  const agentRow: [string, Cell] = [d.c.labels.agent, t.atlas];
  const grant: [string, Cell] = [
    x('Grant in force', 'Действующее поручение', 'Spēkā esošs pilnvarojums'),
    x(`${d.recipient.name}: flights up to ${t.limit}`, `${d.recipient.name}: перелёты до ${t.limit}`, `${d.recipient.name}: lidojumi līdz ${t.limit}`),
  ];
  const waiting: [string, Cell[]] = [x('Waiting for you', 'Ждёт вас', 'Gaida jūs'), [offer, mark(d.action.awaiting_approval)]];
  // A piece of the open screen, then the notice that arrived over it.
  const page = (first: string, rows: [string, Cell | Cell[]][], toast: Block): AppSpec => ({ title, lead: `${first} ${quiet}`, blocks: [{ kind: 'facts', rows }, toast] });
  const states: Record<string, () => AppSpec> = {
    decision: () =>
      page(x('A notice arrived while this page was open.', 'Пока страница была открыта, пришло уведомление.', 'Kamēr lapa bija atvērta, pienāca paziņojums.'), [agentRow, grant, waiting], {
        kind: 'toast',
        text: x(
          `${d.action.awaiting_approval.text}: ${offer}, ${d.now}. Decide by ${d.at.decideBy}.`,
          `${d.action.awaiting_approval.text}: ${offer}, ${d.now}. Решить до ${d.at.decideBy}.`,
          `${d.action.awaiting_approval.text}: ${offer}, ${d.now}. Lēmuma termiņš: ${d.at.decideBy}.`,
        ),
        action: w.link('open', t.open.decision),
      }),
    revised: () =>
      page(
        x('The terms of the offer you have open changed.', 'Условия открытого у вас предложения изменились.', 'Jūsu atvērtā piedāvājuma noteikumi mainījās.'),
        [agentRow, [x('Offer you are reading', 'Предложение, которое вы читаете', 'Piedāvājums, ko lasāt'), `${offer}, ${d.agreed}`], [x('Your place on the page', 'Ваше место на странице', 'Jūsu vieta lapā'), x('Kept', 'Сохранено', 'Saglabāta')]],
        {
          kind: 'toast',
          text: x(
            `The terms changed: total ${d.now} instead of ${d.agreed}. Nothing was charged. The page shows the earlier terms until you open the new ones.`,
            `Условия изменились: итого ${d.now} вместо ${d.agreed}. Ничего не списано. На странице прежние условия, пока вы не откроете новые.`,
            `Noteikumi mainījās: kopā ${d.now}, nevis ${d.agreed}. Nekas nav iekasēts. Lapā ir iepriekšējie noteikumi, līdz atvērsiet jaunos.`,
          ),
          action: w.link('review', x('Review the new terms', 'Посмотреть новые условия', 'Skatīt jaunos noteikumus')),
        },
      ),
    delivered: () =>
      page(
        x('A delivery that had not gone through was recovered.', 'Доставка, которая не проходила, восстановлена.', 'Piegāde, kas neizdevās, ir atjaunota.'),
        [agentRow, [x('Latest operation', 'Последняя операция', 'Pēdējā operācija'), [offer, mark(d.action.committed)]], [d.axes.delivery, mark(d.delivery.acknowledged)]],
        {
          kind: 'toast',
          text: x(
            `Delivery recovered: ${d.recipient.name} acknowledged the receipt. The operation ran once and was not repeated.`,
            `Доставка восстановлена: ${d.recipient.name} подтвердила получение квитанции. Операция выполнена один раз и не повторялась.`,
            `Piegāde atjaunota: ${d.recipient.name} apstiprināja kvīts saņemšanu. Operācija izpildīta vienreiz un nav atkārtota.`,
          ),
          action: w.link('open', t.open.result),
        },
      ),
    expiring: () =>
      page(x('The deadline of a decision is close.', 'Срок одного решения близок.', 'Viena lēmuma termiņš ir tuvu.'), [agentRow, waiting, [d.c.labels.decideBy, d.at.decideBy]], {
        kind: 'toast',
        text: x(
          `The deadline is close: ${offer}, ${d.now}. Without your answer the request expires and nothing is done.`,
          `Срок близок: ${offer}, ${d.now}. Без вашего ответа запрос истечёт, и ничего не будет сделано.`,
          `Termiņš ir tuvu: ${offer}, ${d.now}. Bez jūsu atbildes pieprasījums beigsies, un nekas netiks darīts.`,
        ),
        action: w.link('open', t.open.decision),
      }),
  };
  return states[state]?.();
};

const landing: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const s = shared(locale);
  const signIn = x('Sign in', 'Войти', 'Pierakstīties');
  const link: [string, Cell] = [x('Link', 'Ссылка', 'Saite'), { text: `pactlatch.example${w.path}`, code: true }];
  const states: Record<string, () => AppSpec> = {
    continue: () => ({
      title: x('Sign in to continue', 'Войдите, чтобы продолжить', 'Pierakstieties, lai turpinātu'),
      lead: x(
        'This link came from a message. After you sign in, you arrive at the page it points to.',
        'Эта ссылка пришла из сообщения. После входа вы попадёте на страницу, на которую она ведёт.',
        'Šī saite nāca no ziņas. Pēc pierakstīšanās jūs nonāksiet lapā, uz kuru tā ved.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            link,
            [
              x('What it opens', 'Что она открывает', 'Ko tā atver'),
              x('Shown after sign-in, to the person the message was sent to', 'Показывается после входа тому, кому отправлено сообщение', 'Tiek rādīts pēc pierakstīšanās tam, kam ziņa nosūtīta'),
            ],
            [
              x('What a link can do', 'Что может ссылка', 'Ko saite var'),
              x('Open a page. Nothing is ever approved, paid or changed from a link.', 'Открыть страницу. По ссылке никогда ничего не одобряется, не оплачивается и не меняется.', 'Atvērt lapu. Ar saiti nekad nekas netiek apstiprināts, apmaksāts vai mainīts.'),
            ],
          ],
        },
      ],
      acts: { signin: signIn },
    }),
    expired: () => ({
      title: x('This link has expired', 'Срок ссылки истёк', 'Saites termiņš beidzās'),
      lead: x(
        'It worked for 24 hours after the message was sent. What it pointed to is not lost: sign in and open it from the cabinet.',
        'Она действовала 24 часа после отправки сообщения. То, на что она вела, не пропало: войдите и откройте это из кабинета.',
        'Tā darbojās 24 stundas pēc ziņas nosūtīšanas. Tas, uz ko tā veda, nav zudis: pierakstieties un atveriet to kabinetā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [link, [x('Changed by the expiry', 'Что изменило истечение', 'Ko mainīja termiņa beigas'), x('Nothing. No decision was made for you.', 'Ничего. За вас ничего не решено.', 'Neko. Jūsu vietā nekas nav izlemts.')]],
        },
      ],
      acts: { signin: signIn },
    }),
    used: () => ({
      title: x('This link was already used', 'Эта ссылка уже использована', 'Šī saite jau ir izmantota'),
      lead: x(
        'A link opens its page once. Sign in to reach the same page from the cabinet.',
        'Ссылка открывает свою страницу один раз. Войдите, чтобы попасть на ту же страницу из кабинета.',
        'Saite atver savu lapu vienreiz. Pierakstieties, lai nonāktu tajā pašā lapā no kabineta.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            link,
            [
              x('If it was not you', 'Если это были не вы', 'Ja tas nebijāt jūs'),
              x('Opening a link changes nothing. After sign-in, check the devices in your cabinet.', 'Открытие ссылки ничего не меняет. После входа проверьте устройства в кабинете.', 'Saites atvēršana neko nemaina. Pēc pierakstīšanās pārbaudiet ierīces kabinetā.'),
            ],
          ],
        },
      ],
      acts: { signin: signIn },
    }),
    forbidden: () => ({
      title: s.forbidden.title,
      frame: { signed: true, user: PEOPLE.receiver },
      lead: x(
        'You are signed in as another person than the one this link was sent to. Nothing about the page is shown.',
        'Вы вошли не как тот, кому отправлена эта ссылка. О странице ничего не показано.',
        'Jūs esat pierakstījies kā cita persona, nevis tā, kurai saite nosūtīta. Par lapu nekas netiek rādīts.',
      ),
      blocks: [{ kind: 'facts', rows: [[s.forbidden.address, { text: w.path, code: true }]] }],
      acts: { switch: x('Switch account', 'Сменить учётную запись', 'Mainīt kontu') },
    }),
    offline: () => ({
      title: s.offline.title,
      lead: x(
        'The link was not opened and nothing was sent. Nothing is ever approved from a link, with a connection or without one.',
        'Ссылка не открыта, и ничего не отправлено. По ссылке никогда ничего не одобряется, есть соединение или нет.',
        'Saite nav atvērta, un nekas nav nosūtīts. Ar saiti nekad nekas netiek apstiprināts, ar savienojumu vai bez tā.',
      ),
      blocks: [{ kind: 'facts', rows: [link] }],
      acts: { retry: s.acts.retry },
    }),
  };
  return states[state]?.();
};

const exporting: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const s = shared(locale);
  const { d } = t;
  const crumb = IDS.receipt;
  const title = x('Export the receipt', 'Экспорт квитанции', 'Kvīts eksports');
  const signedName = x('Signed JSON envelope', 'Подписанный JSON-конверт', 'Parakstīta JSON aploksne');
  const maskedName = x('Masked envelope', 'Маскированный конверт', 'Maskēta aploksne');
  const form = x('Form of the file', 'Вид файла', 'Faila veids');
  const MASKED = `receipt-${IDS.receipt}.redacted.json`;
  const fileOf = (name: string): [string, Cell] => [x('File', 'Файл', 'Fails'), { text: name, code: true }];
  const file = fileOf(FILE);
  const hidden: Cell = { text: x('Hidden', 'Скрыто', 'Paslēpts'), withheld: true };
  const verify = x('Verify in the browser', 'Проверить в браузере', 'Pārbaudīt pārlūkā');
  // The three lines that check a downloaded file on the reader's own device.
  const localOf = (name: string): Block[] => [
    { kind: 'head', text: x('Check it on your own device', 'Проверьте на своём устройстве', 'Pārbaudiet savā ierīcē') },
    {
      kind: 'code',
      label: x('Commands that verify the file locally', 'Команды для локальной проверки файла', 'Komandas faila lokālai pārbaudei'),
      text: [`sha256sum ${name}`, `pactlatch verify --receipt ${name} --trust trust.json`, 'echo "exit code: $?"'].join('\n'),
      copy: {
        action: x('Copy the commands', 'Скопировать команды', 'Kopēt komandas'),
        done: x('Copied.', 'Скопировано.', 'Nokopēts.'),
        failed: x('Not copied. The commands are selected: press Ctrl+C.', 'Не скопировано. Команды выделены: нажмите Ctrl+C.', 'Nav nokopēts. Komandas ir iezīmētas: nospiediet Ctrl+C.'),
      },
    },
    {
      kind: 'text',
      text: x(
        'The check needs no network. trust.json holds the keys you chose to trust, obtained apart from the receipt. Exit code 0 is the expected result, 3 a mismatch, 4 not enough data.',
        'Проверке не нужна сеть. В trust.json лежат ключи, которым вы решили доверять, полученные отдельно от квитанции. Код выхода 0 — ожидаемый результат, 3 — расхождение, 4 — недостаточно данных.',
        'Pārbaudei nav vajadzīgs tīkls. Failā trust.json ir atslēgas, kurām izvēlējāties uzticēties, iegūtas atsevišķi no kvīts. Izejas kods 0 ir gaidītais rezultāts, 3 ir neatbilstība, 4 ir nepietiekami dati.',
      ),
    },
  ];
  const states: Record<string, () => AppSpec> = {
    choose: () => ({
      title,
      crumb,
      lead: x(
        `Choose the form in which this receipt leaves PactLatch. ${t.recall}`,
        `Выберите, в каком виде эта квитанция покидает PactLatch. ${t.recall}`,
        `Izvēlieties, kādā veidā šī kvīts atstāj PactLatch. ${t.recall}`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.receipt, { text: IDS.receipt, code: true }],
            [x('It records', 'Что в ней записано', 'Kas tajā ierakstīts'), `${d.what}, ${d.recipient.name}, ${d.now}`],
            [d.axes.signature, [mark(d.signature.signed), { text: IDS.key, code: true }]],
          ],
        },
        {
          kind: 'form',
          action: w.to('generate'),
          submit: x('Prepare the file', 'Подготовить файл', 'Sagatavot failu'),
          note: x(
            'To withdraw an export later stops new downloads only.',
            'Отзыв экспорта позже прекращает только новые скачивания.',
            'Eksporta atsaukšana vēlāk aptur tikai jaunas lejupielādes.',
          ),
          fields: [
            {
              name: 'form',
              label: form,
              value: 'signed',
              choices: [
                [
                  'signed',
                  signedName,
                  x(
                    'The whole receipt with its signature. Whoever has the trust file can check it without the network.',
                    'Квитанция целиком с подписью. Проверить её без сети может любой, у кого есть файл доверия.',
                    'Visa kvīts ar parakstu. To bez tīkla var pārbaudīt ikviens, kam ir uzticamības fails.',
                  ),
                ],
                [
                  'masked',
                  maskedName,
                  x(
                    'Six fields are hidden and each is named. The masked copy is signed apart, so it can be checked too.',
                    'Шесть полей скрыты, и каждое названо. Маскированная копия подписана отдельно, поэтому её тоже можно проверить.',
                    'Seši lauki ir paslēpti, un katrs ir nosaukts. Maskētā kopija ir parakstīta atsevišķi, tāpēc arī to var pārbaudīt.',
                  ),
                ],
              ],
            },
          ],
        },
      ],
      acts: { print: x('Open the printable view', 'Открыть вид для печати', 'Atvērt drukas skatu') },
    }),
    generating: () => ({
      title,
      crumb,
      lead: x('The file is being prepared. Nothing has left PactLatch yet.', 'Файл готовится. PactLatch пока ничего не покинуло.', 'Fails tiek gatavots. Nekas vēl nav atstājis PactLatch.'),
      blocks: [
        { kind: 'facts', rows: [[form, signedName], file] },
        { kind: 'busy', text: x('Preparing the file.', 'Готовим файл.', 'Gatavo failu.'), rows: 1 },
      ],
      events: { ready: x('The file is ready', 'Файл готов', 'Fails ir gatavs'), failed: x('The file could not be prepared', 'Файл подготовить не удалось', 'Failu neizdevās sagatavot') },
    }),
    ready: () => ({
      title: x('The file is ready', 'Файл готов', 'Fails ir gatavs'),
      crumb,
      lead: x(
        `The signed envelope was saved to this device. ${t.recall}`,
        `Подписанный конверт сохранён на этом устройстве. ${t.recall}`,
        `Parakstītā aploksne ir saglabāta šajā ierīcē. ${t.recall}`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [file, ['SHA-256', { text: 'sha256:6a27b8a526a7850a7652958d3630b3550c6928848473391db997de37e83c81fe', code: true }], [d.axes.signature, [mark(d.signature.signed), { text: IDS.key, code: true }]]],
        },
        ...localOf(FILE),
      ],
      acts: { verify },
    }),
    redacted: () => ({
      title: x('The masked file is ready', 'Маскированный файл готов', 'Maskētais fails ir gatavs'),
      crumb,
      lead: x(
        `Four fields are hidden and each is named below. ${t.recall}`,
        `Четыре поля скрыты, каждое названо ниже. ${t.recall}`,
        `Četri lauki ir paslēpti, katrs nosaukts zemāk. ${t.recall}`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [fileOf(MASKED), ['SHA-256', { text: 'sha256:4ba9270b6aa72c38defba2e9ecb90f8d0f50d29ba5b03e321f73035dc253aa37', code: true }], [d.axes.signature, [mark(d.signature.masked), { text: IDS.key, code: true }]]],
        },
        { kind: 'head', text: x('Hidden in this copy', 'Скрыто в этой копии', 'Paslēpts šajā kopijā') },
        {
          kind: 'facts',
          rows: [
            [x('Who decided', 'Кто решил', 'Kas izlēma'), hidden],
            [x('Booking reference', 'Номер брони', 'Rezervācijas numurs'), hidden],
            [x('Amount', 'Сумма', 'Summa'), hidden],
            [x('Request at the airline', 'Запрос в авиакомпании', 'Pieprasījums aviokompānijā'), hidden],
          ],
        },
        {
          kind: 'text',
          text: x(
            'Kept: the operation, the recipient, the four states with their times, the issuer, the key and the signature of the masked copy.',
            'Осталось: операция, получатель, четыре состояния с их временем, издающий узел, ключ и подпись маскированной копии.',
            'Palicis: operācija, saņēmējs, četri stāvokļi ar to laikiem, izdevējmezgls, atslēga un maskētās kopijas paraksts.',
          ),
        },
        ...localOf(MASKED),
      ],
      acts: { verify },
    }),
    failed: () => ({
      title: x('The file was not prepared', 'Файл не подготовлен', 'Fails nav sagatavots'),
      crumb,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The export failed', 'Экспорт не удался', 'Eksports neizdevās'),
          text: x(
            'No file was made and nothing left PactLatch. The receipt itself is not changed.',
            'Файл не создан, и PactLatch ничего не покинуло. Сама квитанция не изменена.',
            'Fails nav izveidots, un nekas nav atstājis PactLatch. Pati kvīts nav mainīta.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [s.error.reason, x('The export service did not answer in 10 seconds', 'Служба экспорта не ответила за 10 секунд', 'Eksporta dienests neatbildēja 10 sekunžu laikā')],
            [s.error.trace, { text: TRACE, code: true }],
            [t.receipt, { text: IDS.receipt, code: true }],
          ],
        },
      ],
      acts: { retry: x('Choose again', 'Выбрать заново', 'Izvēlēties vēlreiz') },
    }),
  };
  return states[state]?.();
};

const mailDecision: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d } = t;
  const waits = d.action.awaiting_approval;
  const states: Record<string, () => AppSpec> = {
    'one-time': () =>
      t.letter(
        x('Decision needed', 'Нужно решение', 'Vajadzīgs lēmums'),
        x(
          'Sent when an agent asks for a one-time permission that only the person can give.',
          'Отправляется, когда агент просит разовое разрешение, которое может дать только человек.',
          'Tiek sūtīts, kad aģents lūdz vienreizēju atļauju, ko var dot tikai cilvēks.',
        ),
        {
          subject: `${waits.text}: ${d.what}, ${d.now}`,
          preheader: x(
            `Atlas asks to book a flight at ${d.recipient.name}. Nothing is booked until you decide.`,
            `Atlas просит забронировать рейс в ${d.recipient.name}. Пока вы не решили, ничего не бронируется.`,
            `Atlas lūdz rezervēt lidojumu pie ${d.recipient.name}. Kamēr neesat izlēmis, nekas netiek rezervēts.`,
          ),
          head: `${waits.text}: ${d.what}`,
          paras: [
            x(
              `Your agent Atlas asks for a one-time permission to book a flight at ${d.recipient.name}. Nothing is booked and nothing is charged until you decide.`,
              `Ваш агент Atlas просит разовое разрешение забронировать рейс в ${d.recipient.name}. Пока вы не решили, ничего не бронируется и не списывается.`,
              `Jūsu aģents Atlas lūdz vienreizēju atļauju rezervēt lidojumu pie ${d.recipient.name}. Kamēr neesat izlēmis, nekas netiek rezervēts un nekas netiek iekasēts.`,
            ),
            t.protectedPage,
            x(
              'If nobody decides by the deadline, the request expires and nothing is done.',
              'Если к сроку никто не решит, запрос истечёт, и ничего не будет сделано.',
              'Ja līdz termiņam neviens neizlems, pieprasījums beigsies, un nekas netiks darīts.',
            ),
          ],
          rows: [[d.c.labels.recipient, t.recipient], [d.c.labels.flight, d.route], [d.c.terms.total, t.total], [d.c.labels.decideBy, d.at.decideBy], t.row.action(waits)],
          open: [t.open.decision, w.to('open')],
          why: t.why.owner,
        },
      ),
    changed: () =>
      t.letter(
        x('Terms changed', 'Условия изменились', 'Noteikumi mainījās'),
        x(
          'Sent when the terms of an offer change before anything is sent to the service.',
          'Отправляется, когда условия предложения меняются до того, как что-либо ушло сервису.',
          'Tiek sūtīts, kad piedāvājuma noteikumi mainās, pirms kaut kas nosūtīts pakalpojumam.',
        ),
        {
          subject: `${waits.text}: ${x(`new total ${d.now}`, `новый итог ${d.now}`, `jauna kopsumma ${d.now}`)}`,
          preheader: x(
            `The airport fee at ${d.recipient.name} rose. Nothing was charged.`,
            `В ${d.recipient.name} вырос аэропортовый сбор. Ничего не списано.`,
            `${d.recipient.name} lidostas nodeva pieauga. Nekas nav iekasēts.`,
          ),
          head: d.action.review.text,
          paras: [
            x(
              `The airport fee at ${d.recipient.name} rose before the booking was sent. The total is now ${d.now} instead of ${d.agreed}.`,
              `В ${d.recipient.name} вырос аэропортовый сбор до отправки бронирования. Теперь итог ${d.now} вместо ${d.agreed}.`,
              `${d.recipient.name} lidostas nodeva pieauga, pirms rezervācija tika nosūtīta. Tagad kopsumma ir ${d.now}, nevis ${d.agreed}.`,
            ),
            x(
              'Your earlier approval no longer applies. Nothing was booked and nothing was charged.',
              'Прежнее согласие больше не действует. Ничего не забронировано и ничего не списано.',
              'Iepriekšējā piekrišana vairs nav spēkā. Nekas nav rezervēts, un nekas nav iekasēts.',
            ),
            x(
              'The new terms need a separate decision from you, on a protected page after you sign in.',
              'Новые условия требуют от вас отдельного решения на защищённой странице после входа.',
              'Jaunajiem noteikumiem vajadzīgs atsevišķs jūsu lēmums aizsargātā lapā pēc pierakstīšanās.',
            ),
          ],
          rows: [[d.c.labels.agreed, d.agreed], [d.c.labels.now, d.now], [d.c.labels.difference, d.delta], [d.c.labels.changed, d.at.changed], [d.c.labels.decideBy, d.at.decideBy]],
          open: [t.open.terms, w.to('open')],
          why: t.why.owner,
        },
      ),
    'second-approver': () =>
      t.letter(
        x('Second approval needed', 'Нужно второе согласие', 'Vajadzīga otrā piekrišana'),
        x(
          'Sent to the second person when an action needs two approvals and the first is given.',
          'Отправляется второму лицу, когда действию нужны два согласия и первое уже дано.',
          'Tiek sūtīts otrajai personai, kad darbībai vajadzīgas divas piekrišanas un pirmā ir dota.',
        ),
        {
          subject: `${waits.text}: ${x('you are the second approver', 'вы второй согласующий', 'jūs esat otrais apstiprinātājs')}`,
          preheader: x(
            `${PEOPLE.curator} approved first. Nothing is sent until you decide too.`,
            `${PEOPLE.curator} уже дала согласие. Пока не решите и вы, ничего не отправляется.`,
            `${PEOPLE.curator} apstiprināja pirmā. Kamēr neizlemsiet arī jūs, nekas netiek nosūtīts.`,
          ),
          head: `${waits.text}: ${x('second approval', 'второе согласие', 'otrā piekrišana')}`,
          paras: [
            x(
              `This action needs the approval of two people. ${PEOPLE.curator} gave the first, and yours is the second.`,
              `Этому действию нужно согласие двух человек. Первое дала ${PEOPLE.curator}, второе — ваше.`,
              `Šai darbībai vajadzīga divu cilvēku piekrišana. Pirmo deva ${PEOPLE.curator}, otrā ir jūsu.`,
            ),
            x(
              'One approval is not enough: nothing is sent to the service until both are given. Your refusal ends the request.',
              'Одного согласия недостаточно: сервису ничего не отправляется, пока не даны оба. Ваш отказ завершает запрос.',
              'Ar vienu piekrišanu nepietiek: pakalpojumam nekas netiek sūtīts, kamēr nav dotas abas. Jūsu atteikums pieprasījumu noslēdz.',
            ),
            t.protectedPage,
          ],
          rows: [[d.c.labels.recipient, t.recipient], [d.c.terms.total, t.total], [x('First approval', 'Первое согласие', 'Pirmā piekrišana'), PEOPLE.curator], [d.c.labels.decideBy, d.at.decideBy], t.row.action(waits)],
          open: [t.open.decision, w.to('open')],
          why: t.why.member,
        },
      ),
    expiring: () =>
      t.letter(
        x('Deadline close', 'Срок близок', 'Termiņš tuvojas'),
        x(
          'Sent once, when a decision is still open shortly before its deadline.',
          'Отправляется один раз, когда решение ещё не принято незадолго до срока.',
          'Tiek sūtīts vienreiz, kad lēmums vēl nav pieņemts īsi pirms termiņa.',
        ),
        {
          subject: `${waits.text}: ${x(`the deadline is ${d.at.decideBy}`, `срок ${d.at.decideBy}`, `termiņš ${d.at.decideBy}`)}`,
          preheader: x(
            'Without your answer the request expires. Nothing is approved for you.',
            'Без вашего ответа запрос истечёт. За вас ничего не одобряется.',
            'Bez jūsu atbildes pieprasījums beigsies. Jūsu vietā nekas netiek apstiprināts.',
          ),
          head: `${waits.text}: ${x('the deadline is close', 'срок близок', 'termiņš ir tuvu')}`,
          paras: [
            x(
              `The request of Atlas to book a flight at ${d.recipient.name} still waits for your decision.`,
              `Запрос Atlas на бронирование рейса в ${d.recipient.name} всё ещё ждёт вашего решения.`,
              `Atlas pieprasījums rezervēt lidojumu pie ${d.recipient.name} joprojām gaida jūsu lēmumu.`,
            ),
            x(
              'If the deadline passes without your answer, the request expires and nothing is done. No timer ever approves for you.',
              'Если срок пройдёт без вашего ответа, запрос истечёт, и ничего не будет сделано. Таймер никогда не одобряет за вас.',
              'Ja termiņš paies bez jūsu atbildes, pieprasījums beigsies, un nekas netiks darīts. Taimeris nekad neapstiprina jūsu vietā.',
            ),
          ],
          rows: [[d.c.labels.recipient, t.recipient], [d.c.terms.total, t.total], [d.c.labels.decideBy, d.at.decideBy]],
          open: [t.open.decision, w.to('open')],
          why: t.why.owner,
        },
      ),
  };
  return states[state]?.();
};

const mailResult: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d } = t;
  const observed = money(OBSERVED, locale);
  const big = x('1\u00a0234\u00a0567.89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR');
  const pending = x('delivery confirmation pending', 'подтверждение доставки ожидается', 'piegādes apstiprinājums tiek gaidīts');
  const onPage = x('The receipt is on the protected page.', 'Квитанция находится на защищённой странице.', 'Kvīts ir aizsargātajā lapā.');
  const states: Record<string, () => AppSpec> = {
    committed: () =>
      t.letter(
        x('Result: verified', 'Результат: проверено', 'Rezultāts: pārbaudīts'),
        x(
          'Sent when the record of the service confirms the effect and it matches what was agreed.',
          'Отправляется, когда запись сервиса подтверждает эффект и он совпадает с согласованным.',
          'Tiek sūtīts, kad pakalpojuma ieraksts apstiprina rezultātu un tas sakrīt ar saskaņoto.',
        ),
        {
          subject: `${d.action.committed.text}: ${d.what}, ${d.now}`,
          preheader: `${d.check.match.text}. ${onPage}`,
          head: `${d.action.committed.text}. ${d.check.match.text}.`,
          paras: [
            x(
              `The flight is booked at ${d.recipient.name} for ${d.now}, the amount you approved.`,
              `Рейс забронирован в ${d.recipient.name} за ${d.now}: это сумма, которую вы одобрили.`,
              `Lidojums ir rezervēts pie ${d.recipient.name} par ${d.now}: tā ir summa, ko apstiprinājāt.`,
            ),
            x(
              'The record of the airline was read back and compared with what you agreed to. The two are the same.',
              'Запись авиакомпании прочитана и сопоставлена с тем, на что вы согласились. Они совпадают.',
              'Aviokompānijas ieraksts ir nolasīts un salīdzināts ar to, kam piekritāt. Tie sakrīt.',
            ),
            x(
              'The ticket is a fact of its own. Its state, the booking reference and the receipt are on the protected page, not in this email.',
              'Билет — отдельный факт. Его состояние, номер бронирования и квитанция находятся на защищённой странице, а не в этом письме.',
              'Biļete ir atsevišķs fakts. Tās stāvoklis, rezervācijas numurs un kvīts ir aizsargātajā lapā, nevis šajā vēstulē.',
            ),
          ],
          rows: [t.row.action(d.action.committed), t.row.check(d.check.match), t.row.delivery(d.delivery.acknowledged), [t.observed, d.at.observed], [d.c.terms.total, d.now]],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    'ack-pending': () =>
      t.letter(
        x('Result: delivery pending', 'Результат: доставка ожидается', 'Rezultāts: piegāde tiek gaidīta'),
        x(
          'Sent when the effect is confirmed and the delivery of the receipt is not acknowledged yet.',
          'Отправляется, когда эффект подтверждён, а доставка квитанции ещё не подтверждена.',
          'Tiek sūtīts, kad rezultāts ir apstiprināts, bet kvīts piegāde vēl nav apstiprināta.',
        ),
        {
          subject: `${d.action.committed.text}, ${pending}: ${d.what}`,
          preheader: x(
            'The booking happened once. Only the delivery of the receipt is still open.',
            'Бронирование состоялось один раз. Не завершена только доставка квитанции.',
            'Rezervācija notika vienreiz. Nepabeigta ir tikai kvīts piegāde.',
          ),
          head: `${d.action.committed.text}, ${pending}`,
          paras: [
            x(
              `The flight is booked at ${d.recipient.name} for ${d.now}, and the record of the airline matches what you agreed to.`,
              `Рейс забронирован в ${d.recipient.name} за ${d.now}, и запись авиакомпании совпадает с согласованным.`,
              `Lidojums ir rezervēts pie ${d.recipient.name} par ${d.now}, un aviokompānijas ieraksts sakrīt ar saskaņoto.`,
            ),
            x(
              'The receipt was sent, and the acknowledgement of its delivery has not arrived. That changes nothing in what happened.',
              'Квитанция отправлена, но подтверждение её доставки не пришло. Это ничего не меняет в том, что произошло.',
              'Kvīts ir nosūtīta, bet tās piegādes apstiprinājums nav pienācis. Tas nemaina to, kas notika.',
            ),
            x(
              'The delivery is tried again by itself. A redelivery sends the same receipt and never books again.',
              'Доставка повторяется сама. Повторная доставка отправляет ту же квитанцию и никогда не бронирует заново.',
              'Piegāde tiek atkārtota pati. Atkārtota piegāde nosūta to pašu kvīti un nekad nerezervē vēlreiz.',
            ),
          ],
          rows: [t.row.action(d.action.committed), t.row.check(d.check.match), t.row.delivery(d.delivery.retry_wait), [d.c.terms.total, d.now]],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    review: () =>
      t.letter(
        x('Result: terms changed', 'Результат: условия изменились', 'Rezultāts: noteikumi mainījās'),
        x(
          'Sent when an attempt ends because the terms changed before anything was sent.',
          'Отправляется, когда попытка завершена из-за изменения условий до отправки.',
          'Tiek sūtīts, kad mēģinājums beidzas, jo noteikumi mainījās pirms nosūtīšanas.',
        ),
        {
          subject: `${d.action.review.text}: ${d.what}`,
          preheader: x(`Total ${d.now} instead of ${d.agreed}. Nothing was charged.`, `Итого ${d.now} вместо ${d.agreed}. Ничего не списано.`, `Kopā ${d.now}, nevis ${d.agreed}. Nekas nav iekasēts.`),
          head: d.action.review.text,
          paras: [
            x(
              `You approved ${d.agreed}. Before the booking was sent, the airport fee rose and the total became ${d.now}.`,
              `Вы одобрили ${d.agreed}. До отправки бронирования аэропортовый сбор вырос, и итог стал ${d.now}.`,
              `Jūs apstiprinājāt ${d.agreed}. Pirms rezervācijas nosūtīšanas lidostas nodeva pieauga, un kopsumma kļuva ${d.now}.`,
            ),
            x(
              'This attempt is closed. Nothing was sent to the airline, nothing was booked and nothing was charged.',
              'Эта попытка закрыта. Авиакомпании ничего не отправлено, ничего не забронировано и ничего не списано.',
              'Šis mēģinājums ir slēgts. Aviokompānijai nekas nav nosūtīts, nekas nav rezervēts un nekas nav iekasēts.',
            ),
            x(
              'The new terms are a new offer. It is never accepted for you: it waits for a separate decision.',
              'Новые условия — это новое предложение. Оно никогда не принимается за вас: оно ждёт отдельного решения.',
              'Jaunie noteikumi ir jauns piedāvājums. Tas nekad netiek pieņemts jūsu vietā: tas gaida atsevišķu lēmumu.',
            ),
          ],
          rows: [t.row.action(d.action.review), t.row.check(d.check.none), [d.c.labels.agreed, d.agreed], [d.c.labels.now, d.now], [d.c.labels.difference, d.delta]],
          open: [t.open.terms, w.to('open')],
          why: t.why.owner,
        },
      ),
    mismatch: () =>
      t.letter(
        x('Result: a difference', 'Результат: расхождение', 'Rezultāts: atšķirība'),
        x(
          'Sent when the effect happened and the record of the service differs from what was agreed.',
          'Отправляется, когда эффект состоялся, а запись сервиса отличается от согласованного.',
          'Tiek sūtīts, kad rezultāts ir noticis, bet pakalpojuma ieraksts atšķiras no saskaņotā.',
        ),
        {
          subject: `${d.action.committed.text}. ${d.check.mismatch.text}: ${d.what}`,
          preheader: x(
            `Agreed ${d.now}, observed ${observed}. An incident is open.`,
            `Согласовано ${d.now}, наблюдается ${observed}. Открыт инцидент.`,
            `Saskaņots ${d.now}, novērots ${observed}. Ir atvērts incidents.`,
          ),
          head: `${d.action.committed.text}. ${d.check.mismatch.text}.`,
          paras: [
            x(
              `The booking at ${d.recipient.name} happened. You approved ${d.now}, and the record of the airline shows a charge of ${observed}.`,
              `Бронирование в ${d.recipient.name} состоялось. Вы одобрили ${d.now}, а в записи авиакомпании списание ${observed}.`,
              `Rezervācija pie ${d.recipient.name} ir notikusi. Jūs apstiprinājāt ${d.now}, bet aviokompānijas ierakstā ir maksājums ${observed}.`,
            ),
            x(
              'An incident is open. You are not asked to approve the higher amount, and nothing is run again.',
              'Открыт инцидент. Вас не просят одобрить большую сумму, и ничего не выполняется повторно.',
              'Ir atvērts incidents. Jums netiek lūgts apstiprināt lielāko summu, un nekas netiek izpildīts atkārtoti.',
            ),
            x(
              'You can open a dispute from the result page. The facts of the operation are attached by themselves.',
              'Спор можно открыть со страницы результата. Факты операции прикладываются сами.',
              'Strīdu var atvērt no rezultāta lapas. Operācijas fakti tiek pievienoti paši.',
            ),
          ],
          rows: [t.row.action(d.action.committed), t.row.check(d.check.mismatch), [d.c.labels.agreed, d.now], [t.observed, `${observed}, ${d.at.observed}`], [d.c.labels.difference, money(OBSERVED - ITEMS.flight, locale, true)]],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    indeterminate: () =>
      t.letter(
        d.action.indeterminate.text,
        x(
          'Sent when a command left for the service and no answer came back.',
          'Отправляется, когда команда ушла сервису, а ответ не вернулся.',
          'Tiek sūtīts, kad komanda ir nosūtīta pakalpojumam, bet atbilde nav atgriezusies.',
        ),
        {
          subject: `${d.action.indeterminate.text}: ${d.what}`,
          preheader: x(
            'Nothing has to be repeated. The status is being read from the airline.',
            'Ничего повторять не нужно. Статус читается у авиакомпании.',
            'Nekas nav jāatkārto. Statuss tiek nolasīts no aviokompānijas.',
          ),
          head: d.action.indeterminate.text,
          paras: [
            x(
              `The booking command was sent to ${d.recipient.name}, and no answer came back. It is not known whether the flight was booked or whether anything was charged.`,
              `Команда на бронирование отправлена в ${d.recipient.name}, но ответ не вернулся. Неизвестно, забронирован ли рейс и было ли списание.`,
              `Rezervācijas komanda ir nosūtīta ${d.recipient.name}, bet atbilde nav atgriezusies. Nav zināms, vai lidojums ir rezervēts un vai kaut kas ir iekasēts.`,
            ),
            x(
              'Nothing has to be repeated. Do not book again and do not ask Atlas to try again: a second command could book twice.',
              'Ничего повторять не нужно. Не бронируйте заново и не просите Atlas попробовать ещё раз: вторая команда может забронировать дважды.',
              'Nekas nav jāatkārto. Nerezervējiet vēlreiz un nelūdziet Atlas mēģināt vēlreiz: otra komanda varētu rezervēt divreiz.',
            ),
            x(
              'PactLatch keeps reading the record of the airline. You get one more message when the outcome is established, whichever it is.',
              'PactLatch продолжает читать запись авиакомпании. Когда исход будет установлен, каким бы он ни был, придёт ещё одно письмо.',
              'PactLatch turpina lasīt aviokompānijas ierakstu. Kad iznākums būs noskaidrots, lai kāds tas būtu, pienāks vēl viena vēstule.',
            ),
          ],
          rows: [t.row.action(d.action.indeterminate), t.row.check(d.check.unknown), [t.sent, d.at.sent], [x('Amount you approved', 'Одобренная сумма', 'Apstiprinātā summa'), d.now]],
          open: [x('Read the status', 'Прочитать статус', 'Nolasīt statusu'), w.to('open')],
          why: t.why.owner,
        },
      ),
    denied: () =>
      t.letter(
        x('Result: refusal recorded', 'Результат: отказ записан', 'Rezultāts: atteikums ierakstīts'),
        x('Sent when the person refuses. A refusal has a receipt of its own.', 'Отправляется, когда человек отказал. У отказа есть своя квитанция.', 'Tiek sūtīts, kad cilvēks atsaka. Atteikumam ir sava kvīts.'),
        {
          subject: `${d.action.denied.text}: ${d.what}, ${d.now}`,
          preheader: x(
            'Nothing was sent to the airline and nothing was charged.',
            'Авиакомпании ничего не отправлено, и ничего не списано.',
            'Aviokompānijai nekas nav nosūtīts, un nekas nav iekasēts.',
          ),
          head: d.action.denied.text,
          paras: [
            x(
              `You refused the flight booking at ${d.recipient.name}. Nothing was sent to the airline, nothing was booked and nothing was charged.`,
              `Вы отказали в бронировании рейса в ${d.recipient.name}. Авиакомпании ничего не отправлено, ничего не забронировано и ничего не списано.`,
              `Jūs atteicāt lidojuma rezervāciju pie ${d.recipient.name}. Aviokompānijai nekas nav nosūtīts, nekas nav rezervēts un nekas nav iekasēts.`,
            ),
            x(
              'The refusal is recorded in a receipt. A receipt proves the decision, and this decision was a refusal.',
              'Отказ записан в квитанции. Квитанция подтверждает решение, и это решение — отказ.',
              'Atteikums ir ierakstīts kvītī. Kvīts apliecina lēmumu, un šis lēmums bija atteikums.',
            ),
          ],
          rows: [t.row.action(d.action.denied), [t.decided, d.at.decided], [d.c.labels.recipient, t.recipient], [t.receipt, IDS.receipt]],
          open: [x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), w.to('open')],
          why: t.why.owner,
        },
      ),
    partial: () =>
      t.letter(
        x('Result of a group', 'Результат группы', 'Grupas rezultāts'),
        x(
          'Sent when every item of a group that may end partly has a result of its own.',
          'Отправляется, когда у каждой позиции группы, которой разрешён частичный итог, есть свой результат.',
          'Tiek sūtīts, kad katrai grupas pozīcijai, kurai atļauts daļējs iznākums, ir savs rezultāts.',
        ),
        {
          subject: `${d.group.partial.text}: ${x('2 of 3 items of the trip', '2 из 3 позиций поездки', '2 no 3 ceļojuma pozīcijām')}`,
          preheader: x(
            'Each of the three items has its own result. The group is never run again as a whole.',
            'У каждой из трёх позиций свой результат. Группа никогда не выполняется заново целиком.',
            'Katrai no trim pozīcijām ir savs rezultāts. Grupa nekad netiek izpildīta vēlreiz visa.',
          ),
          head: d.group.partial.text,
          paras: [
            x(
              'You allowed this group to end partly. Each item ran on its own, and each has its own result below.',
              'Вы разрешили этой группе завершиться частично. Каждая позиция выполнялась отдельно, и у каждой ниже свой результат.',
              'Jūs atļāvāt šai grupai beigties daļēji. Katra pozīcija tika izpildīta atsevišķi, un katrai zemāk ir savs rezultāts.',
            ),
            x(
              `${d.recipient.name} raised the fee of the flight before anything was sent. The flight was not booked and nothing was charged for it.`,
              `${d.recipient.name} повысила сбор за рейс до отправки. Рейс не забронирован, и за него ничего не списано.`,
              `${d.recipient.name} paaugstināja lidojuma maksu, pirms kaut kas tika nosūtīts. Lidojums nav rezervēts, un par to nekas nav iekasēts.`,
            ),
            x(
              'The two finished items stay as they are. Only the flight waits for your decision, and the group is never run again as a whole.',
              'Две завершённые позиции остаются как есть. Вашего решения ждёт только рейс, а группа никогда не выполняется заново целиком.',
              'Divas pabeigtās pozīcijas paliek, kā ir. Jūsu lēmumu gaida tikai lidojums, un grupa nekad netiek izpildīta vēlreiz visa.',
            ),
          ],
          rows: [
            [d.items.flight, `${money(ITEMS.flight, locale)}, ${plain(d.action.review)}`],
            [d.items.hotel, `${money(ITEMS.hotel, locale)}, ${plain(d.action.committed)}`],
            [d.items.book, `${money(ITEMS.book, locale)}, ${plain(d.action.committed)}`],
            [d.axes.group, plain(d.group.partial)],
            [x('Charged in all', 'Списано всего', 'Iekasēts kopā'), money(ITEMS.hotel + ITEMS.book, locale)],
          ],
          open: [x('Open the group', 'Открыть группу', 'Atvērt grupu'), w.to('open')],
          why: t.why.owner,
        },
      ),
    extremes: () =>
      t.letter(
        x('Result: long values', 'Результат: длинные значения', 'Rezultāts: garas vērtības'),
        x(
          'A specimen: the longest identifier, a seven-figure amount with cents and one moment in two zones. None of them is cut.',
          'Образец: самый длинный идентификатор, семизначная сумма с центами и один момент в двух поясах. Ничего не обрезано.',
          'Paraugs: garākais identifikators, septiņciparu summa ar centiem un viens brīdis divās joslās. Nekas nav apgriezts.',
        ),
        {
          subject: `${d.action.committed.text}: ${big}`,
          preheader: `${d.check.match.text}. ${x('Card and document numbers are not in this email.', 'Номеров карт и документов в этом письме нет.', 'Karšu un dokumentu numuru šajā vēstulē nav.')}`,
          head: `${d.action.committed.text}. ${d.check.match.text}.`,
          paras: [
            x(
              `The operation at ${d.recipient.name} is confirmed by the record of the service, and the record matches what was agreed.`,
              `Операция в ${d.recipient.name} подтверждена записью сервиса, и запись совпадает с согласованным.`,
              `Operāciju pie ${d.recipient.name} apstiprina pakalpojuma ieraksts, un ieraksts sakrīt ar saskaņoto.`,
            ),
            x(
              'The identifier is written whole. The amount keeps its cents, and the moment is given in your zone and in UTC.',
              'Идентификатор записан целиком. Сумма сохраняет центы, а момент дан в вашем поясе и в UTC.',
              'Identifikators ir rakstīts pilnībā. Summa saglabā centus, un brīdis ir dots jūsu joslā un UTC.',
            ),
            x(
              'This email carries no card number, no document number and no address. They are shown only on the protected page.',
              'В этом письме нет ни номера карты, ни номера документа, ни адреса. Они показаны только на защищённой странице.',
              'Šajā vēstulē nav ne kartes numura, ne dokumenta numura, ne adreses. Tie redzami tikai aizsargātajā lapā.',
            ),
          ],
          rows: [[t.operation, IDS.long], [d.c.terms.total, big], [t.observed, `${d.at.observed} (${d.at.utc})`], t.row.action(d.action.committed), t.row.check(d.check.match)],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
  };
  return states[state]?.();
};

const mailGrant: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const access = shell(locale).items.access;
  const flights = x(`Flights up to ${t.limit} each`, `Перелёты до ${t.limit} каждый`, `Lidojumi līdz ${t.limit} katrs`);
  const limit = x('Limit', 'Лимит', 'Limits');
  const used = money(ITEMS.hotel, locale);
  const cap = money(HOTEL_LIMIT, locale);
  const left = money(HOTEL_LIMIT - ITEMS.hotel, locale);
  const states: Record<string, () => AppSpec> = {
    granted: () =>
      t.letter(
        x('Grant given', 'Поручение выдано', 'Pilnvarojums piešķirts'),
        x(
          'Sent when the person gives an agent a standing grant at a service.',
          'Отправляется, когда человек выдаёт агенту поручение у сервиса.',
          'Tiek sūtīts, kad cilvēks piešķir aģentam pilnvarojumu pie pakalpojuma.',
        ),
        {
          subject: x(
            `Grant in force: Atlas at ${d.recipient.name}, flights up to ${t.limit}`,
            `Поручение действует: Atlas в ${d.recipient.name}, перелёты до ${t.limit}`,
            `Pilnvarojums spēkā: Atlas pie ${d.recipient.name}, lidojumi līdz ${t.limit}`,
          ),
          preheader: x(
            'A changed price still needs a new decision. You can revoke the grant at any time.',
            'Изменённая цена всё равно требует нового решения. Поручение можно отозвать в любой момент.',
            'Mainītai cenai joprojām vajadzīgs jauns lēmums. Pilnvarojumu var atsaukt jebkurā brīdī.',
          ),
          head: x('A standing grant is in force', 'Поручение действует', 'Pilnvarojums ir spēkā'),
          paras: [
            x(
              `You gave Atlas a standing grant at ${d.recipient.name}. Within its limit Atlas may book a flight without asking you each time.`,
              `Вы выдали Atlas поручение в ${d.recipient.name}. В пределах лимита Atlas может бронировать рейс, не спрашивая вас каждый раз.`,
              `Jūs piešķīrāt Atlas pilnvarojumu pie ${d.recipient.name}. Limita robežās Atlas var rezervēt lidojumu, nejautājot jums katru reizi.`,
            ),
            x(
              'A standing grant is not a one-time permission: it stays until it expires or you revoke it. A booking above the limit, or one whose price changed, comes to you as a separate decision.',
              'Поручение — не разовое разрешение: оно действует, пока не истечёт или пока вы его не отзовёте. Бронирование выше лимита или с изменившейся ценой придёт к вам отдельным решением.',
              'Pilnvarojums nav vienreizēja atļauja: tas ir spēkā, līdz beidzas vai līdz to atsaucat. Rezervācija virs limita vai ar mainītu cenu nonāks pie jums kā atsevišķs lēmums.',
            ),
          ],
          rows: [
            [d.c.labels.agent, t.atlas],
            [t.service, t.recipient],
            [limit, flights],
            [t.until, m.until],
            [x('Where to revoke', 'Где отозвать', 'Kur atsaukt'), x(`Cabinet, section ${access}`, `Кабинет, раздел «${access}»`, `Kabinets, sadaļa «${access}»`)],
          ],
          open: [t.open.grant, w.to('open')],
          why: t.why.owner,
        },
      ),
    revoked: () =>
      t.letter(
        x('Grant revoked', 'Поручение отозвано', 'Pilnvarojums atsaukts'),
        x(
          'Sent when a grant is revoked. It names what was stopped and what had already been sent.',
          'Отправляется, когда поручение отозвано. В нём названо, что остановлено и что уже было отправлено.',
          'Tiek sūtīts, kad pilnvarojums ir atsaukts. Tajā nosaukts, kas apturēts un kas jau bija nosūtīts.',
        ),
        {
          subject: `${d.action.revoked.text}: ${x(`the grant of Atlas at ${d.recipient.name}`, `поручение Atlas в ${d.recipient.name}`, `Atlas pilnvarojums pie ${d.recipient.name}`)}`,
          preheader: x(
            'One command had already been sent. A revocation cannot call it back.',
            'Одна команда уже была отправлена. Отзыв не может её вернуть.',
            'Viena komanda jau bija nosūtīta. Atsaukums to nevar atgriezt.',
          ),
          head: `${d.action.revoked.text}: ${x('the grant of Atlas', 'поручение Atlas', 'Atlas pilnvarojums')}`,
          paras: [
            x(
              `You revoked the grant of Atlas at ${d.recipient.name}. From now on no new action is accepted under it.`,
              `Вы отозвали поручение Atlas в ${d.recipient.name}. С этого момента новые действия по нему не принимаются.`,
              `Jūs atsaucāt Atlas pilnvarojumu pie ${d.recipient.name}. Turpmāk ar to netiek pieņemta neviena jauna darbība.`,
            ),
            x(
              'One operation had not been sent yet: it was stopped and nothing was done. One command had already left for the airline: a revocation cannot call it back.',
              'Одна операция ещё не была отправлена: она остановлена, ничего не сделано. Одна команда уже ушла авиакомпании: отзыв не может её вернуть.',
              'Viena operācija vēl nebija nosūtīta: tā ir apturēta, un nekas nav izdarīts. Viena komanda jau bija aizgājusi aviokompānijai: atsaukums to nevar atgriezt.',
            ),
            x(
              'The outcome of the sent command is being established and is reported apart. Nothing has to be repeated.',
              'Исход отправленной команды выясняется и сообщается отдельно. Ничего повторять не нужно.',
              'Nosūtītās komandas iznākums tiek noskaidrots un tiek paziņots atsevišķi. Nekas nav jāatkārto.',
            ),
          ],
          rows: [
            [x('Grant', 'Поручение', 'Pilnvarojums'), plain(d.action.revoked)],
            [x('Stopped before sending', 'Остановлено до отправки', 'Apturēts pirms nosūtīšanas'), x('1 operation, nothing done', '1 операция, ничего не сделано', '1 operācija, nekas nav izdarīts')],
            [x('Already sent', 'Уже отправлено', 'Jau nosūtīts'), x(`1 command, ${d.at.sent}`, `1 команда, ${d.at.sent}`, `1 komanda, ${d.at.sent}`)],
            [x('Outcome of that command', 'Исход этой команды', 'Šīs komandas iznākums'), plain(d.action.pending_verification)],
          ],
          open: [t.open.revocation, w.to('open')],
          why: t.why.owner,
        },
      ),
    'budget-low': () =>
      t.letter(
        x('Budget nearly used', 'Бюджет почти исчерпан', 'Budžets gandrīz iztērēts'),
        x('Sent once, when little is left of the budget of a grant.', 'Отправляется один раз, когда от бюджета поручения осталось мало.', 'Tiek sūtīts vienreiz, kad no pilnvarojuma budžeta atlicis maz.'),
        {
          subject: x(
            `Budget nearly used: ${left} left at ${d.hotel.name}`,
            `Бюджет почти исчерпан: в ${d.hotel.name} осталось ${left}`,
            `Budžets gandrīz iztērēts: pie ${d.hotel.name} atlicis ${left}`,
          ),
          preheader: x(`Atlas used ${used} of ${cap}. Nothing was stopped.`, `Atlas израсходовал ${used} из ${cap}. Ничего не остановлено.`, `Atlas iztērēja ${used} no ${cap}. Nekas nav apturēts.`),
          head: x(`${left} left of the budget`, `От бюджета осталось ${left}`, `No budžeta atlicis ${left}`),
          paras: [
            x(
              `Atlas has used ${used} of the ${cap} you allowed at ${d.hotel.name}.`,
              `Atlas израсходовал ${used} из ${cap}, которые вы разрешили в ${d.hotel.name}.`,
              `Atlas ir iztērējis ${used} no ${cap}, ko atļāvāt pie ${d.hotel.name}.`,
            ),
            x(
              'The grant stays in force and nothing was stopped. A request above what is left is not sent: it comes to you as a separate decision.',
              'Поручение продолжает действовать, ничего не остановлено. Запрос на сумму больше остатка не отправляется: он придёт к вам отдельным решением.',
              'Pilnvarojums paliek spēkā, un nekas nav apturēts. Pieprasījums virs atlikuma netiek sūtīts: tas nonāks pie jums kā atsevišķs lēmums.',
            ),
            x(
              'The budget is never raised by itself. You change it in the cabinet, or leave it as it is.',
              'Бюджет сам никогда не увеличивается. Вы меняете его в кабинете либо оставляете как есть.',
              'Budžets pats nekad nepalielinās. Jūs to maināt kabinetā vai atstājat, kā ir.',
            ),
          ],
          rows: [[t.service, `${d.hotel.name}, ${d.hotel.domain}`], [x('Budget', 'Бюджет', 'Budžets'), cap], [x('Used', 'Израсходовано', 'Iztērēts'), used], [x('Left', 'Осталось', 'Atlicis'), left]],
          open: [t.open.grant, w.to('open')],
          why: t.why.owner,
        },
      ),
    expired: () =>
      t.letter(
        x('Grant expired', 'Срок поручения истёк', 'Pilnvarojums beidzies'),
        x('Sent when a grant reaches the end of its term.', 'Отправляется, когда срок поручения заканчивается.', 'Tiek sūtīts, kad pilnvarojuma termiņš beidzas.'),
        {
          subject: x(`Grant expired: Atlas at ${d.recipient.name}`, `Срок поручения истёк: Atlas в ${d.recipient.name}`, `Pilnvarojums beidzies: Atlas pie ${d.recipient.name}`),
          preheader: x(
            'Atlas can no longer act under it. Finished operations are not changed.',
            'Atlas больше не может по нему действовать. Завершённые операции не меняются.',
            'Atlas ar to vairs nevar rīkoties. Pabeigtās operācijas nemainās.',
          ),
          head: x('The grant reached the end of its term', 'Срок поручения закончился', 'Pilnvarojuma termiņš ir beidzies'),
          paras: [
            x(
              `The standing grant of Atlas at ${d.recipient.name} expired. From now on every booking there needs your decision.`,
              `Срок поручения Atlas в ${d.recipient.name} истёк. Теперь каждое бронирование там требует вашего решения.`,
              `Atlas pilnvarojums pie ${d.recipient.name} ir beidzies. Turpmāk katrai rezervācijai tur vajadzīgs jūsu lēmums.`,
            ),
            x(
              'Operations that are finished stay as they are, with their receipts. Nothing is renewed by itself: a new grant is a new decision.',
              'Завершённые операции остаются как есть, со своими квитанциями. Само ничего не продлевается: новое поручение — это новое решение.',
              'Pabeigtās operācijas paliek, kā ir, ar savām kvītīm. Nekas netiek pagarināts pats: jauns pilnvarojums ir jauns lēmums.',
            ),
          ],
          rows: [[d.c.labels.agent, t.atlas], [t.service, t.recipient], [limit, flights], [x('Expired', 'Истекло', 'Beidzās'), m.until]],
          open: [t.open.grant, w.to('open')],
          why: t.why.owner,
        },
      ),
  };
  return states[state]?.();
};

const mailAccess: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { m } = t;
  const developer = x('Developer', 'Разработчик', 'Izstrādātājs');
  const approver = x('Approver', 'Согласующий', 'Apstiprinātājs');
  const states: Record<string, () => AppSpec> = {
    invite: () =>
      t.letter(
        x('Invitation', 'Приглашение', 'Uzaicinājums'),
        x(
          'Sent when an administrator invites a person to an organization.',
          'Отправляется, когда администратор приглашает человека в организацию.',
          'Tiek sūtīts, kad administrators uzaicina cilvēku organizācijā.',
        ),
        {
          subject: x(
            `Invitation to ${ORG.name}: developer, test environment`,
            `Приглашение в ${ORG.name}: разработчик, тестовая среда`,
            `Uzaicinājums uz ${ORG.name}: izstrādātājs, testa vide`,
          ),
          preheader: x(
            'Nothing is joined until you accept, and accepting needs your sign-in.',
            'Вы ни к чему не присоединяетесь, пока не примете приглашение, а для этого нужно войти.',
            'Jūs nekam nepievienojaties, kamēr nepieņemat uzaicinājumu, un tam ir jāpierakstās.',
          ),
          head: x(`${PEOPLE.admin} invites you to ${ORG.name}`, `${PEOPLE.admin} приглашает вас в ${ORG.name}`, `${PEOPLE.admin} aicina jūs uz ${ORG.name}`),
          paras: [
            x(
              `${PEOPLE.admin}, an administrator of ${ORG.name}, invites you to join as a developer in the test environment.`,
              `${PEOPLE.admin}, администратор ${ORG.name}, приглашает вас присоединиться как разработчик в тестовой среде.`,
              `${PEOPLE.admin}, ${ORG.name} administrators, aicina jūs pievienoties kā izstrādātājam testa vidē.`,
            ),
            x(
              'The link opens the invitation. You accept or decline there after you sign in, and opening the link joins nothing.',
              'Ссылка открывает приглашение. Принять или отклонить его можно там, после входа, а открытие ссылки ни к чему вас не присоединяет.',
              'Saite atver uzaicinājumu. Pieņemt vai noraidīt to varat tur, pēc pierakstīšanās, un saites atvēršana jūs nekam nepievieno.',
            ),
          ],
          rows: [[t.org, ORG.name], [x('Role', 'Роль', 'Loma'), developer], [t.env, t.test], [x('Invited by', 'Пригласил', 'Uzaicināja'), PEOPLE.admin], [t.until, m.until]],
          open: [x('Open the invitation', 'Открыть приглашение', 'Atvērt uzaicinājumu'), w.to('open'), 'https://pactlatch.example/invite/inv_4t8w'],
          why: x(
            `You get this message because ${PEOPLE.admin} entered this address in an invitation.`,
            `Вы получили это письмо, потому что ${PEOPLE.admin} указал этот адрес в приглашении.`,
            `Jūs saņēmāt šo vēstuli, jo ${PEOPLE.admin} norādīja šo adresi uzaicinājumā.`,
          ),
          link: x(
            'The link works until the invitation expires. If you did not expect it, do nothing: nothing is joined.',
            'Ссылка действует, пока не истечёт приглашение. Если вы его не ждали, ничего не делайте: вы ни к чему не присоединитесь.',
            'Saite darbojas, līdz uzaicinājums beidzas. Ja to negaidījāt, nedariet neko: jūs nekam netiksiet pievienots.',
          ),
        },
      ),
    'role-changed': () =>
      t.letter(
        x('Role changed', 'Роль изменена', 'Loma mainīta'),
        x(
          'Sent when an administrator changes the role of a person in an organization.',
          'Отправляется, когда администратор меняет роль человека в организации.',
          'Tiek sūtīts, kad administrators maina cilvēka lomu organizācijā.',
        ),
        {
          subject: x(`Your role at ${ORG.name} changed: approver`, `Ваша роль в ${ORG.name} изменена: согласующий`, `Jūsu loma ${ORG.name} ir mainīta: apstiprinātājs`),
          preheader: x(
            'One right was added and one was taken away. Both are named.',
            'Одно право добавлено, одно снято. Оба названы.',
            'Viena tiesība pievienota, viena noņemta. Abas ir nosauktas.',
          ),
          head: x('Your role is now approver', 'Теперь ваша роль — согласующий', 'Tagad jūsu loma ir apstiprinātājs'),
          paras: [
            x(
              `${PEOPLE.admin} changed your role at ${ORG.name} from developer to approver, in the test environment.`,
              `${PEOPLE.admin} изменил вашу роль в ${ORG.name} с разработчика на согласующего, в тестовой среде.`,
              `${PEOPLE.admin} mainīja jūsu lomu ${ORG.name} no izstrādātāja uz apstiprinātāju, testa vidē.`,
            ),
            x(
              'The change is in force now. Your own agents and your personal cabinet are not affected.',
              'Изменение уже действует. Ваших собственных агентов и личного кабинета оно не касается.',
              'Izmaiņa jau ir spēkā. Jūsu pašu aģentus un personīgo kabinetu tā neskar.',
            ),
          ],
          rows: [
            [t.org, ORG.name],
            [x('Was', 'Было', 'Bija'), developer],
            [x('Is now', 'Стало', 'Tagad'), approver],
            [x('Gained', 'Добавлено', 'Iegūts'), x('Decide on requests of the agents of the organization', 'Решать по запросам агентов организации', 'Lemt par organizācijas aģentu pieprasījumiem')],
            [x('Lost', 'Снято', 'Zaudēts'), x('Create and rotate test credentials', 'Создавать и заменять тестовые учётные данные', 'Izveidot un nomainīt testa akreditācijas datus')],
          ],
          open: [x('Open your role', 'Открыть вашу роль', 'Atvērt jūsu lomu'), w.to('open')],
          why: t.why.member,
        },
      ),
    recovery: () =>
      t.letter(
        x('Recovery link', 'Ссылка для восстановления', 'Atjaunošanas saite'),
        x(
          'Sent when somebody asks to recover access for this address. It comes as text only.',
          'Отправляется, когда кто-то запросил восстановление доступа для этого адреса. Приходит только текстом.',
          'Tiek sūtīts, kad kāds lūdz atjaunot piekļuvi šai adresei. Pienāk tikai kā teksts.',
        ),
        {
          subject: x('Recovery link for your PactLatch cabinet', 'Ссылка для восстановления доступа к кабинету PactLatch', 'Saite piekļuves atjaunošanai PactLatch kabinetam'),
          preheader: x(
            'It works once, for 30 minutes. If you did not ask for it, do nothing.',
            'Она действует один раз, 30 минут. Если вы её не запрашивали, ничего не делайте.',
            'Tā darbojas vienreiz, 30 minūtes. Ja to nelūdzāt, nedariet neko.',
          ),
          head: x('Recover access to your cabinet', 'Восстановление доступа к кабинету', 'Piekļuves atjaunošana kabinetam'),
          paras: [
            x(
              'Somebody asked to recover access for this address. If it was you, open the link and follow the steps on the page.',
              'Кто-то запросил восстановление доступа для этого адреса. Если это были вы, откройте ссылку и следуйте шагам на странице.',
              'Kāds lūdza atjaunot piekļuvi šai adresei. Ja tas bijāt jūs, atveriet saiti un sekojiet soļiem lapā.',
            ),
            x(
              'If it was not you, do nothing. Without the link nothing changes: your agents, grants and history stay as they are.',
              'Если это были не вы, ничего не делайте. Без ссылки ничего не меняется: ваши агенты, поручения и история остаются как есть.',
              'Ja tas nebijāt jūs, nedariet neko. Bez saites nekas nemainās: jūsu aģenti, pilnvarojumi un vēsture paliek, kā ir.',
            ),
            x(
              'There is no phone call and no voice code. PactLatch never asks you to pass this link on.',
              'Нет ни звонка, ни голосового кода. PactLatch никогда не просит передать эту ссылку кому-либо.',
              'Nav ne zvana, ne balss koda. PactLatch nekad nelūdz šo saiti kādam nodot.',
            ),
          ],
          rows: [[x('The link works', 'Ссылка действует', 'Saite darbojas'), x('Once, for 30 minutes', 'Один раз, 30 минут', 'Vienreiz, 30 minūtes')], [t.sent, m.now], [x('Expires', 'Истекает', 'Beidzas'), t.day(29, '14:40')]],
          open: [x('Recover access', 'Восстановить доступ', 'Atjaunot piekļuvi'), w.to('open'), 'https://pactlatch.example/recover/rcv_6h2p9d'],
          why: x(
            'You get this message because this address was entered on the recovery page.',
            'Вы получили это письмо, потому что этот адрес ввели на странице восстановления.',
            'Jūs saņēmāt šo vēstuli, jo šī adrese tika ievadīta atjaunošanas lapā.',
          ),
          link: x(
            'The link restores your sign-in on the device that opens it. It approves nothing and changes no grant.',
            'Ссылка восстанавливает вход на устройстве, которое её открыло. Она ничего не одобряет и не меняет поручений.',
            'Saite atjauno pierakstīšanos ierīcē, kas to atver. Tā neko neapstiprina un nemaina pilnvarojumus.',
          ),
        },
      ),
    'new-device': () =>
      t.letter(
        x('New device signed in', 'Вход с нового устройства', 'Pierakstīšanās no jaunas ierīces'),
        x(
          'Sent when a device that was not seen before signs in to the cabinet.',
          'Отправляется, когда в кабинет входит устройство, которого раньше не было.',
          'Tiek sūtīts, kad kabinetā pierakstās ierīce, kas iepriekš nav redzēta.',
        ),
        {
          subject: x('New sign-in to your cabinet: Phone, Riga', 'Новый вход в ваш кабинет: Телефон, Рига', 'Jauna pierakstīšanās jūsu kabinetā: Tālrunis, Rīga'),
          preheader: x(
            'If it was you, nothing is needed. If not, end the session in the cabinet.',
            'Если это были вы, ничего делать не нужно. Если нет, завершите сеанс в кабинете.',
            'Ja tas bijāt jūs, nekas nav jādara. Ja ne, beidziet sesiju kabinetā.',
          ),
          head: x('A new device signed in', 'Выполнен вход с нового устройства', 'Pierakstījās jauna ierīce'),
          paras: [
            x(
              'A device that had not been used before signed in to your cabinet through your identity provider.',
              'В ваш кабинет через вашего поставщика идентификации вошло устройство, которое раньше не использовалось.',
              'Jūsu kabinetā caur jūsu identitātes nodrošinātāju pierakstījās ierīce, kas iepriekš nav lietota.',
            ),
            x(
              'If it was you, nothing is needed. If it was not, end that session in the cabinet: your agents and grants are not changed by ending it.',
              'Если это были вы, ничего делать не нужно. Если нет, завершите этот сеанс в кабинете: агенты и поручения при этом не меняются.',
              'Ja tas bijāt jūs, nekas nav jādara. Ja ne, beidziet šo sesiju kabinetā: aģenti un pilnvarojumi no tā nemainās.',
            ),
          ],
          rows: [[x('Device', 'Устройство', 'Ierīce'), x('Phone, Riga', 'Телефон, Рига', 'Tālrunis, Rīga')], [x('Signed in', 'Вход', 'Pierakstīšanās'), m.yesterday], [x('Session', 'Сеанс', 'Sesija'), x('Open', 'Открыт', 'Atvērta')]],
          open: [x('Review the devices', 'Проверить устройства', 'Pārbaudīt ierīces'), w.to('open')],
          why: t.why.security,
        },
      ),
  };
  return states[state]?.();
};

const mailAdmin: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { m } = t;
  const to = IDRIS;
  const why = t.why.admin;
  const until = t.day(29, '18:10');
  const grantedBy: [string, string] = [x('Granted by', 'Выдал', 'Piešķīra'), PEOPLE.admin];
  const from: [string, string] = [x('From', 'С', 'No'), m.now];
  const states: Record<string, () => AppSpec> = {
    'credential-created': () =>
      t.letter(
        x('Credential created', 'Учётные данные созданы', 'Akreditācijas dati izveidoti'),
        x(
          'Sent to administrators when a credential is created. The secret is never in the email.',
          'Отправляется администраторам, когда созданы учётные данные. Секрета в письме никогда нет.',
          'Tiek sūtīts administratoriem, kad izveidoti akreditācijas dati. Noslēpuma vēstulē nekad nav.',
        ),
        {
          to,
          subject: x(`Credential created at ${ORG.name}: test environment`, `В ${ORG.name} созданы учётные данные: тестовая среда`, `${ORG.name} izveidoti akreditācijas dati: testa vide`),
          preheader: x(
            'The secret was shown once to its creator. It is not in this email.',
            'Секрет показан один раз тому, кто его создал. В этом письме его нет.',
            'Noslēpums vienreiz parādīts tā izveidotājam. Šajā vēstulē tā nav.',
          ),
          head: x('A credential was created', 'Созданы учётные данные', 'Izveidoti akreditācijas dati'),
          paras: [
            x(
              `${PEOPLE.owner} created a credential for the test environment of ${ORG.name}.`,
              `${PEOPLE.owner} создал учётные данные для тестовой среды ${ORG.name}.`,
              `${PEOPLE.owner} izveidoja akreditācijas datus ${ORG.name} testa videi.`,
            ),
            x(
              'The secret was shown once, on the screen of its creator. It is not in this email and cannot be read again anywhere.',
              'Секрет был показан один раз, на экране создателя. В этом письме его нет, и прочитать его снова нигде нельзя.',
              'Noslēpums tika parādīts vienreiz, izveidotāja ekrānā. Šajā vēstulē tā nav, un to vairs nekur nevar nolasīt.',
            ),
            x(
              'If you did not expect this, revoke the credential in the console. A revoked credential stops working at once.',
              'Если вы этого не ожидали, отзовите учётные данные в консоли. Отозванные учётные данные сразу перестают работать.',
              'Ja to negaidījāt, atsauciet akreditācijas datus konsolē. Atsaukti akreditācijas dati uzreiz pārstāj darboties.',
            ),
          ],
          rows: [
            [x('Credential', 'Учётные данные', 'Akreditācijas dati'), 'cred_8w3n5t'],
            [x('Name', 'Название', 'Nosaukums'), 'forum-connector'],
            [t.env, t.test],
            [x('Created by', 'Создал', 'Izveidoja'), PEOPLE.owner],
            [x('Created', 'Создано', 'Izveidots'), m.now],
          ],
          open: [t.open.console, w.to('open')],
          why,
        },
      ),
    'key-rotated': () =>
      t.letter(
        x('Signing key rotated', 'Ключ подписи заменён', 'Paraksta atslēga nomainīta'),
        x(
          'Sent to administrators when the key that signs receipts is replaced.',
          'Отправляется администраторам, когда заменён ключ, которым подписываются квитанции.',
          'Tiek sūtīts administratoriem, kad nomainīta atslēga, ar kuru paraksta kvītis.',
        ),
        {
          to,
          subject: x(`Signing key rotated at ${ORG.name}: ${IDS.key}`, `В ${ORG.name} заменён ключ подписи: ${IDS.key}`, `${ORG.name} nomainīta paraksta atslēga: ${IDS.key}`),
          preheader: x(
            'Earlier receipts stay verifiable with the archived public key.',
            'Прежние квитанции по-прежнему проверяются архивным открытым ключом.',
            'Agrākās kvītis joprojām var pārbaudīt ar arhivēto publisko atslēgu.',
          ),
          head: x('The signing key was rotated', 'Ключ подписи заменён', 'Paraksta atslēga ir nomainīta'),
          paras: [
            x(
              `New receipts of ${ORG.name} are signed with the key ${IDS.key}. The previous key signs nothing from now on.`,
              `Новые квитанции ${ORG.name} подписываются ключом ${IDS.key}. Прежний ключ больше ничего не подписывает.`,
              `Jaunās ${ORG.name} kvītis tiek parakstītas ar atslēgu ${IDS.key}. Iepriekšējā atslēga vairs neko neparaksta.`,
            ),
            x(
              'Receipts signed earlier are not signed again. They stay verifiable: the public half of the previous key is kept in the archive.',
              'Подписанные ранее квитанции не переподписываются. Их по-прежнему можно проверить: открытая часть прежнего ключа хранится в архиве.',
              'Agrāk parakstītās kvītis netiek parakstītas no jauna. Tās joprojām var pārbaudīt: iepriekšējās atslēgas publiskā daļa glabājas arhīvā.',
            ),
            x(
              'Whoever verifies receipts without the network needs the new public key in the trust file. No private key is in this email.',
              'Тем, кто проверяет квитанции без сети, нужен новый открытый ключ в файле доверия. Закрытого ключа в этом письме нет.',
              'Tiem, kas pārbauda kvītis bez tīkla, uzticamības failā vajadzīga jaunā publiskā atslēga. Privātās atslēgas šajā vēstulē nav.',
            ),
          ],
          rows: [
            [x('New key', 'Новый ключ', 'Jaunā atslēga'), IDS.key],
            [x('Previous key', 'Прежний ключ', 'Iepriekšējā atslēga'), 'kid_2026_05'],
            [x('Rotated by', 'Заменил', 'Nomainīja'), PEOPLE.admin],
            [x('Rotated', 'Заменён', 'Nomainīta'), m.now],
          ],
          open: [t.open.console, w.to('open')],
          why,
        },
      ),
    'production-enabled': () =>
      t.letter(
        x('Live environment enabled', 'Рабочая среда включена', 'Darba vide ieslēgta'),
        x(
          'Sent to owners and administrators when the live environment is switched on.',
          'Отправляется владельцам и администраторам, когда включается рабочая среда.',
          'Tiek sūtīts īpašniekiem un administratoriem, kad tiek ieslēgta darba vide.',
        ),
        {
          to,
          subject: x(`Live environment enabled at ${ORG.name}`, `В ${ORG.name} включена рабочая среда`, `${ORG.name} ieslēgta darba vide`),
          preheader: x(
            `Enabled by ${PEOPLE.admin}. Nothing was copied from the test environment.`,
            `Включил ${PEOPLE.admin}. Из тестовой среды ничего не скопировано.`,
            `Ieslēdza ${PEOPLE.admin}. No testa vides nekas nav kopēts.`,
          ),
          head: x('The live environment is enabled', 'Рабочая среда включена', 'Darba vide ir ieslēgta'),
          paras: [
            x(
              `${PEOPLE.admin} enabled the live environment of ${ORG.name}. From now on operations there have real effects.`,
              `${PEOPLE.admin} включил рабочую среду ${ORG.name}. С этого момента операции в ней имеют настоящие последствия.`,
              `${PEOPLE.admin} ieslēdza ${ORG.name} darba vidi. Turpmāk operācijām tajā ir īstas sekas.`,
            ),
            x(
              'Nothing moved from the test environment: no secret, no decision and no grant. Each is made anew in the live environment.',
              'Из тестовой среды ничего не перенесено: ни секреты, ни решения, ни поручения. Всё это создаётся в рабочей среде заново.',
              'No testa vides nekas nav pārcelts: ne noslēpumi, ne lēmumi, ne pilnvarojumi. Darba vidē tie tiek veidoti no jauna.',
            ),
          ],
          rows: [[t.org, ORG.name], [t.env, x('Live', 'Рабочая', 'Darba')], [x('Enabled by', 'Включил', 'Ieslēdza'), PEOPLE.admin], [x('Enabled', 'Включена', 'Ieslēgta'), m.now]],
          open: [t.open.console, w.to('open')],
          why,
        },
      ),
    'support-granted': () =>
      t.letter(
        x('Support access granted', 'Доступ поддержки выдан', 'Atbalsta piekļuve piešķirta'),
        x(
          'Sent when an administrator lets PactLatch support into the organization for a stated time.',
          'Отправляется, когда администратор допускает поддержку PactLatch в организацию на указанное время.',
          'Tiek sūtīts, kad administrators uz noteiktu laiku ielaiž PactLatch atbalstu organizācijā.',
        ),
        {
          to,
          subject: x(`Support access granted until ${until}`, `Доступ поддержки выдан до ${until}`, `Atbalsta piekļuve piešķirta, beigsies ${until}`),
          preheader: x(
            'It ends by itself at the stated time and can be ended earlier.',
            'Он заканчивается сам в указанное время, и его можно завершить раньше.',
            'Tā beidzas pati norādītajā laikā, un to var beigt agrāk.',
          ),
          head: x('Support has access for a stated time', 'У поддержки есть доступ на указанное время', 'Atbalstam ir piekļuve uz noteiktu laiku'),
          paras: [
            x(
              `${PEOPLE.admin} gave PactLatch support access to ${ORG.name}. Support has no access without such a grant.`,
              `${PEOPLE.admin} выдал поддержке PactLatch доступ к ${ORG.name}. Без такой выдачи у поддержки доступа нет.`,
              `${PEOPLE.admin} piešķīra PactLatch atbalstam piekļuvi ${ORG.name}. Bez šādas piešķiršanas atbalstam piekļuves nav.`,
            ),
            x(
              'Support can read what is named below. It cannot approve, change a policy or see a secret, and everything it opens is written to the journal.',
              'Поддержка может читать названное ниже. Она не может одобрять, менять политику или видеть секреты, а всё, что она открывает, записывается в журнал.',
              'Atbalsts var lasīt zemāk nosaukto. Tas nevar apstiprināt, mainīt politiku vai redzēt noslēpumus, un viss, ko tas atver, tiek ierakstīts žurnālā.',
            ),
          ],
          rows: [
            grantedBy,
            [x('May read', 'Может читать', 'Drīkst lasīt'), x('The delivery queue of the test environment', 'Очередь доставки тестовой среды', 'Testa vides piegādes rinda')],
            from,
            [x('Until', 'До', 'Līdz'), until],
          ],
          open: [t.open.console, w.to('open')],
          why,
        },
      ),
    'support-ended': () =>
      t.letter(
        x('Support access ended', 'Доступ поддержки завершён', 'Atbalsta piekļuve beigusies'),
        x(
          'Sent when the stated time passes or an administrator ends the access earlier.',
          'Отправляется, когда указанное время прошло или администратор завершил доступ раньше.',
          'Tiek sūtīts, kad norādītais laiks ir pagājis vai administrators piekļuvi beidz agrāk.',
        ),
        {
          to,
          subject: x(`Support access to ${ORG.name} ended`, `Доступ поддержки к ${ORG.name} завершён`, `Atbalsta piekļuve ${ORG.name} ir beigusies`),
          preheader: x(
            'It ended at the stated time. What support opened is in the journal.',
            'Он закончился в указанное время. Что открывала поддержка, записано в журнале.',
            'Tā beidzās norādītajā laikā. Tas, ko atbalsts atvēra, ir žurnālā.',
          ),
          head: x('Support no longer has access', 'У поддержки больше нет доступа', 'Atbalstam vairs nav piekļuves'),
          paras: [
            x(
              `The access of PactLatch support to ${ORG.name} ended at the stated time. Nobody had to end it by hand.`,
              `Доступ поддержки PactLatch к ${ORG.name} закончился в указанное время. Завершать его вручную не пришлось.`,
              `PactLatch atbalsta piekļuve ${ORG.name} beidzās norādītajā laikā. Nevienam tā nebija jābeidz ar roku.`,
            ),
            x(
              'The journal lists every record support opened, with the time. Support changed nothing: it had no right to.',
              'В журнале названа каждая запись, которую открывала поддержка, и время. Поддержка ничего не меняла: у неё не было на это права.',
              'Žurnālā ir katrs ieraksts, ko atbalsts atvēra, ar laiku. Atbalsts neko nemainīja: tam nebija tādu tiesību.',
            ),
            x(
              'A new access needs a new grant from an administrator.',
              'Для нового доступа нужна новая выдача от администратора.',
              'Jaunai piekļuvei vajadzīga jauna administratora piešķiršana.',
            ),
          ],
          rows: [grantedBy, from, [x('Ended', 'Завершён', 'Beidzās'), until], [x('How it ended', 'Как завершён', 'Kā beidzās'), x('By itself, at the stated time', 'Сам, в указанное время', 'Pati, norādītajā laikā')]],
          open: [x('Open the journal', 'Открыть журнал', 'Atvērt žurnālu'), w.to('open')],
          why,
        },
      ),
    'policy-published': () =>
      t.letter(
        x('Policy version published', 'Версия политики опубликована', 'Politikas versija publicēta'),
        x(
          'Sent when a version of a policy is published. A rollback is published as a new version too.',
          'Отправляется, когда опубликована версия политики. Откат тоже публикуется как новая версия.',
          'Tiek sūtīts, kad publicēta politikas versija. Arī atgriešanās tiek publicēta kā jauna versija.',
        ),
        {
          to,
          subject: x(
            `Policy version 8 published at ${ORG.name}: a rollback to version 6`,
            `В ${ORG.name} опубликована версия политики 8: откат к версии 6`,
            `${ORG.name} publicēta politikas 8. versija: atgriešanās pie 6. versijas`,
          ),
          preheader: x(
            'Version 7 is not deleted. Decisions made under it stay as they are.',
            'Версия 7 не удалена. Решения, принятые при ней, остаются как есть.',
            '7. versija nav dzēsta. Ar to pieņemtie lēmumi paliek, kā ir.',
          ),
          head: x('Version 8 of the policy is in force', 'Действует версия 8 политики', 'Spēkā ir politikas 8. versija'),
          paras: [
            x(
              `${PEOPLE.admin} published version 8 of the policy of ${ORG.name} in the test environment. It carries the rules of version 6: this is a rollback, published as a new version.`,
              `${PEOPLE.admin} опубликовал версию 8 политики ${ORG.name} в тестовой среде. В ней правила версии 6: это откат, опубликованный как новая версия.`,
              `${PEOPLE.admin} publicēja ${ORG.name} politikas 8. versiju testa vidē. Tajā ir 6. versijas kārtulas: tā ir atgriešanās, kas publicēta kā jauna versija.`,
            ),
            x(
              'No version is deleted. Decisions made under version 7 are not changed, and the history shows which version decided each.',
              'Ни одна версия не удаляется. Решения, принятые при версии 7, не меняются, а в истории видно, какая версия решала каждое.',
              'Neviena versija netiek dzēsta. Ar 7. versiju pieņemtie lēmumi nemainās, un vēsturē redzams, kura versija izlēma katru.',
            ),
          ],
          rows: [
            [x('In force', 'Действует', 'Spēkā'), x('Version 8', 'Версия 8', '8. versija')],
            [x('Replaces', 'Заменяет', 'Aizstāj'), x('Version 7', 'Версия 7', '7. versija')],
            [x('Rules of', 'Правила из', 'Kārtulas no'), x('Version 6', 'Версия 6', '6. versija')],
            [x('Published by', 'Опубликовал', 'Publicēja'), PEOPLE.admin],
            [x('Published', 'Опубликована', 'Publicēta'), m.now],
          ],
          open: [t.open.console, w.to('open')],
          why,
        },
      ),
  };
  return states[state]?.();
};

const mailOps: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const to = IDRIS;
  const why = t.why.ops;
  const packet: [string, string] = [x('Export', 'Экспорт', 'Eksports'), x(`Dispute packet ${IDS.packet}`, `Досье спора ${IDS.packet}`, `Strīda pakete ${IDS.packet}`)];
  const gone = t.day(30, '14:10');
  const states: Record<string, () => AppSpec> = {
    'dead-letter': () =>
      t.letter(
        x('Receipt not delivered', 'Квитанция не доставлена', 'Kvīts nav piegādāta'),
        x(
          'Sent to operations when every attempt to deliver a receipt has failed.',
          'Отправляется дежурным, когда все попытки доставить квитанцию не удались.',
          'Tiek sūtīts dežurantiem, kad visi mēģinājumi piegādāt kvīti ir neizdevušies.',
        ),
        {
          to,
          subject: `${d.delivery.dead_letter.text}: ${x(`receipt ${IDS.receipt}`, `квитанция ${IDS.receipt}`, `kvīts ${IDS.receipt}`)}`,
          preheader: x(
            'The operation itself is not affected. A redelivery never runs it again.',
            'Сама операция не затронута. Повторная доставка никогда не выполняет её заново.',
            'Pati operācija nav skarta. Atkārtota piegāde to nekad neizpilda vēlreiz.',
          ),
          head: `${d.axes.delivery}: ${d.delivery.dead_letter.text}`,
          paras: [
            x(
              'The receipt was sent again and again for 24 hours, and the recipient never acknowledged it. The attempts have stopped.',
              'Квитанция отправлялась снова и снова 24 часа, но получатель её так и не подтвердил. Попытки прекращены.',
              'Kvīts tika sūtīta atkal un atkal 24 stundas, bet saņēmējs to neapstiprināja. Mēģinājumi ir pārtraukti.',
            ),
            x(
              'What happened in the operation is not changed by this: the action and the fact check are stated below as they were.',
              'То, что произошло в операции, от этого не меняется: действие и проверка фактов указаны ниже как были.',
              'Tas, kas notika operācijā, no tā nemainās: darbība un faktu pārbaude zemāk ir norādītas, kā bija.',
            ),
            x(
              'From the queue you can send the same receipt once more. That is a redelivery: it never runs the operation again.',
              'Из очереди можно отправить ту же квитанцию ещё раз. Это повторная доставка: она никогда не выполняет операцию заново.',
              'No rindas to pašu kvīti var nosūtīt vēlreiz. Tā ir atkārtota piegāde: tā nekad neizpilda operāciju vēlreiz.',
            ),
          ],
          rows: [
            t.row.action(d.action.committed),
            t.row.check(d.check.match),
            t.row.delivery(d.delivery.dead_letter),
            [x('First attempt', 'Первая попытка', 'Pirmais mēģinājums'), d.at.observed],
            [x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), t.day(30, '14:13')],
          ],
          open: [x('Open the queue', 'Открыть очередь', 'Atvērt rindu'), w.to('open')],
          why,
        },
      ),
    'ack-age': () =>
      t.letter(
        x('Acknowledgement overdue', 'Подтверждение задерживается', 'Apstiprinājums kavējas'),
        x(
          'Sent to operations when a receipt waits too long for an acknowledgement although the recipient answers.',
          'Отправляется дежурным, когда квитанция слишком долго ждёт подтверждения, хотя получатель отвечает.',
          'Tiek sūtīts dežurantiem, kad kvīts pārāk ilgi gaida apstiprinājumu, lai gan saņēmējs atbild.',
        ),
        {
          to,
          subject: `${d.delivery.sent_unconfirmed.text}: ${x(`receipt ${IDS.receipt}, 40 minutes`, `квитанция ${IDS.receipt}, 40 минут`, `kvīts ${IDS.receipt}, 40 minūtes`)}`,
          preheader: x(
            'The recipient answers and has not acknowledged the receipt. The runbook says what to check.',
            'Получатель отвечает, но квитанцию не подтвердил. В инструкции сказано, что проверить.',
            'Saņēmējs atbild, bet kvīti nav apstiprinājis. Instrukcijā teikts, ko pārbaudīt.',
          ),
          head: `${d.axes.delivery}: ${d.delivery.sent_unconfirmed.text}`,
          paras: [
            x(
              'The receipt was sent 40 minutes ago. The address of the recipient answers, and no acknowledgement of this receipt has come back.',
              'Квитанция отправлена 40 минут назад. Адрес получателя отвечает, но подтверждение этой квитанции не вернулось.',
              'Kvīts nosūtīta pirms 40 minūtēm. Saņēmēja adrese atbild, bet šīs kvīts apstiprinājums nav atgriezies.',
            ),
            x(
              'An answer without an acknowledgement is not a delivery. The operation itself is not in question and is not run again.',
              'Ответ без подтверждения — это не доставка. Сама операция не под вопросом и не выполняется заново.',
              'Atbilde bez apstiprinājuma nav piegāde. Pati operācija nav apšaubīta un netiek izpildīta vēlreiz.',
            ),
            x(
              'The runbook lists what to check at the recipient and when to redeliver.',
              'В инструкции перечислено, что проверить у получателя и когда доставлять повторно.',
              'Instrukcijā uzskaitīts, ko pārbaudīt pie saņēmēja un kad piegādāt atkārtoti.',
            ),
          ],
          rows: [
            t.row.delivery(d.delivery.sent_unconfirmed),
            t.row.action(d.action.committed),
            [t.sent, d.at.observed],
            [x('Waiting', 'Ожидание', 'Gaida'), x('40 minutes', '40 минут', '40 minūtes')],
            [x('Recipient last answered', 'Последний ответ получателя', 'Saņēmēja pēdējā atbilde'), t.day(29, '14:53')],
          ],
          open: [x('Open the runbook', 'Открыть инструкцию', 'Atvērt instrukciju'), w.to('open')],
          why,
        },
      ),
    investigation: () =>
      t.letter(
        x('Investigation opened', 'Расследование открыто', 'Izmeklēšana atvērta'),
        x(
          'Sent to operations when the time for reconciliation passes and the outcome is still not known.',
          'Отправляется дежурным, когда срок сверки прошёл, а исход всё ещё неизвестен.',
          'Tiek sūtīts dežurantiem, kad saskaņošanas termiņš ir pagājis, bet iznākums joprojām nav zināms.',
        ),
        {
          to,
          subject: `${d.action.investigating.text}: ${IDS.operation}`,
          preheader: x(
            'The outcome is not known. Nobody may set it by hand, and nothing is sent again.',
            'Исход неизвестен. Никто не может задать его вручную, и ничего не отправляется повторно.',
            'Iznākums nav zināms. Neviens to nevar iestatīt ar roku, un nekas netiek sūtīts atkārtoti.',
          ),
          head: d.action.investigating.text,
          paras: [
            x(
              `A command was sent to ${d.recipient.name} and no answer came back. The time for reconciliation passed without a fact that can be checked.`,
              `Команда отправлена в ${d.recipient.name}, ответ не вернулся. Срок сверки прошёл без факта, который можно проверить.`,
              `Komanda nosūtīta ${d.recipient.name}, atbilde nav atgriezusies. Saskaņošanas termiņš pagāja bez pārbaudāma fakta.`,
            ),
            x(
              'The outcome is not known. It is neither a success nor a failure until the record of the service is read, and nobody can set it by hand.',
              'Исход неизвестен. Это не успех и не отказ, пока не прочитана запись сервиса, и вручную его задать нельзя.',
              'Iznākums nav zināms. Tas nav ne izdošanās, ne neizdošanās, kamēr nav nolasīts pakalpojuma ieraksts, un ar roku to iestatīt nevar.',
            ),
            x(
              'The command is not sent again, and the reserved amount is not released until the outcome is established.',
              'Команда не отправляется повторно, а зарезервированная сумма не освобождается, пока исход не установлен.',
              'Komanda netiek sūtīta atkārtoti, un rezervētā summa netiek atbrīvota, kamēr iznākums nav noskaidrots.',
            ),
          ],
          rows: [t.row.action(d.action.investigating), t.row.check(d.check.unknown), [t.operation, IDS.operation], [t.sent, d.at.sent], [x('Reserved', 'Зарезервировано', 'Rezervēts'), d.now]],
          open: [x('Open the investigation', 'Открыть расследование', 'Atvērt izmeklēšanu'), w.to('open')],
          why,
        },
      ),
    'export-ready': () =>
      t.letter(
        x('Export ready', 'Экспорт готов', 'Eksports gatavs'),
        x(
          'Sent when an export that was asked for is ready to download.',
          'Отправляется, когда запрошенный экспорт готов к скачиванию.',
          'Tiek sūtīts, kad pieprasītais eksports ir gatavs lejupielādei.',
        ),
        {
          to,
          subject: x(
            `Export ready: dispute packet ${IDS.packet}, available for 24 hours`,
            `Экспорт готов: досье спора ${IDS.packet}, доступно 24 часа`,
            `Eksports gatavs: strīda pakete ${IDS.packet}, pieejama 24 stundas`,
          ),
          preheader: x(`The file is downloaded after sign-in. ${t.recall}`, `Файл скачивается после входа. ${t.recall}`, `Fails tiek lejupielādēts pēc pierakstīšanās. ${t.recall}`),
          head: x('The export is ready for 24 hours', 'Экспорт готов и доступен 24 часа', 'Eksports ir gatavs un pieejams 24 stundas'),
          paras: [
            x(
              'The export you asked for is ready. The file is not attached: you download it from the protected page after you sign in.',
              'Запрошенный вами экспорт готов. Файл не приложен: его скачивают с защищённой страницы после входа.',
              'Jūsu pieprasītais eksports ir gatavs. Fails nav pievienots: to lejupielādē no aizsargātās lapas pēc pierakstīšanās.',
            ),
            x(
              'The download works for 24 hours. Your rights are checked again at the moment of the download.',
              'Скачивание доступно 24 часа. В момент скачивания ваши права проверяются ещё раз.',
              'Lejupielāde ir pieejama 24 stundas. Lejupielādes brīdī jūsu tiesības tiek pārbaudītas vēlreiz.',
            ),
            x(
              `${t.recall} To withdraw the export stops new downloads only.`,
              `${t.recall} Отзыв экспорта прекращает только новые скачивания.`,
              `${t.recall} Eksporta atsaukšana aptur tikai jaunas lejupielādes.`,
            ),
          ],
          rows: [packet, [x('Ready', 'Готов', 'Gatavs'), m.now], [x('Available until', 'Доступен до', 'Pieejams līdz'), gone]],
          open: [x('Open the export', 'Открыть экспорт', 'Atvērt eksportu'), w.to('open')],
          why,
        },
      ),
    'export-expired': () =>
      t.letter(
        x('Export expired', 'Срок экспорта истёк', 'Eksports beidzies'),
        x('Sent when the time of an export passes. The file is deleted.', 'Отправляется, когда срок экспорта прошёл. Файл удаляется.', 'Tiek sūtīts, kad eksporta termiņš ir pagājis. Fails tiek dzēsts.'),
        {
          to,
          subject: x(`Export expired: dispute packet ${IDS.packet}`, `Срок экспорта истёк: досье спора ${IDS.packet}`, `Eksports beidzies: strīda pakete ${IDS.packet}`),
          preheader: x(
            'The file was deleted. Copies already downloaded are not affected.',
            'Файл удалён. Уже скачанные копии это не затрагивает.',
            'Fails ir dzēsts. Jau lejupielādētās kopijas tas neskar.',
          ),
          head: x('The export is no longer available', 'Экспорт больше недоступен', 'Eksports vairs nav pieejams'),
          paras: [
            x(
              'The 24 hours of the export passed and its file was deleted. The records it was made from are not changed.',
              '24 часа экспорта прошли, и его файл удалён. Записи, из которых он сделан, не изменены.',
              'Eksporta 24 stundas ir pagājušas, un tā fails ir dzēsts. Ieraksti, no kuriem tas veidots, nav mainīti.',
            ),
            x(
              'A copy that was downloaded before stays where it is: it cannot be recalled.',
              'Копия, скачанная раньше, остаётся там, где она есть: отозвать её нельзя.',
              'Agrāk lejupielādēta kopija paliek tur, kur tā ir: to nevar atsaukt.',
            ),
            x(
              'If the file is still needed, ask for a new export. Your rights are checked again.',
              'Если файл всё ещё нужен, запросите новый экспорт. Ваши права проверяются заново.',
              'Ja fails joprojām ir vajadzīgs, pieprasiet jaunu eksportu. Jūsu tiesības tiek pārbaudītas no jauna.',
            ),
          ],
          rows: [packet, [x('Expired', 'Истёк', 'Beidzās'), gone], [x('Downloads', 'Скачивания', 'Lejupielādes'), `1, ${t.day(29, '14:20')}`]],
          open: [x('Open the exports', 'Открыть экспорты', 'Atvērt eksportus'), w.to('open')],
          why,
        },
      ),
  };
  return states[state]?.();
};

const mailIdentity: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const forum = SITES.forum;
  // These messages have no transition of their own in the inventory: each opens the landing of a link.
  const page = at(locale, 'D08-LINK/continue');
  const why = t.why.owner;
  const publisher: [string, string] = [x('Publisher', 'Издатель', 'Izdevējs'), agent.publisher];
  const given = x('Given', 'Выдано', 'Piešķirts');
  const share = x('Confirmed at 1 of 3 sites', 'Подтверждено на 1 из 3 сайтов', 'Apstiprināts 1 no 3 vietnēm');
  const stands = x('The first decision stands', 'Первое решение оставлено в силе', 'Pirmais lēmums paliek spēkā');
  const states: Record<string, () => AppSpec> = {
    registered: () =>
      t.letter(
        x('Agent registered', 'Агент зарегистрирован', 'Aģents reģistrēts'),
        x(
          'Sent when an agent is registered to the person. The email carries no full details.',
          'Отправляется, когда агент зарегистрирован на человека. Полных сведений в письме нет.',
          'Tiek sūtīts, kad aģents ir reģistrēts uz cilvēku. Pilnu ziņu vēstulē nav.',
        ),
        {
          subject: x('Atlas is registered to you', 'Atlas зарегистрирован на вас', 'Atlas ir reģistrēts uz jums'),
          preheader: x('It has an identity and no access anywhere yet.', 'У него есть идентичность и пока нет доступа никуда.', 'Tam ir identitāte, un piekļuves vēl nekur nav.'),
          head: x('Atlas is registered', 'Atlas зарегистрирован', 'Atlas ir reģistrēts'),
          paras: [
            x(
              'The agent Atlas was registered to you with one instance. Registration gives an identity and nothing else.',
              'Агент Atlas зарегистрирован на вас с одним экземпляром. Регистрация даёт идентичность и больше ничего.',
              'Aģents Atlas ir reģistrēts uz jums ar vienu eksemplāru. Reģistrācija dod identitāti un neko vairāk.',
            ),
            x(
              'Atlas has no access to any service. A service gets access only after you choose it and agree to what it asks.',
              'У Atlas нет доступа ни к одному сервису. Сервис получает доступ только после того, как вы его выберете и согласитесь с его запросом.',
              'Atlas nav piekļuves nevienam pakalpojumam. Pakalpojums iegūst piekļuvi tikai tad, kad to izvēlaties un piekrītat tā prasītajam.',
            ),
            x(
              'The identifier and the keys are not in this email. They are on the protected page.',
              'Идентификатора и ключей в этом письме нет. Они на защищённой странице.',
              'Identifikatora un atslēgu šajā vēstulē nav. Tie ir aizsargātajā lapā.',
            ),
          ],
          rows: [
            [d.c.labels.agent, t.atlas],
            publisher,
            [x('Registered', 'Зарегистрирован', 'Reģistrēts'), m.registered],
            [x('Access to services', 'Доступ к сервисам', 'Piekļuve pakalpojumiem'), t.none],
          ],
          open: [x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), page],
          why,
        },
      ),
    'confirm-ownership': () =>
      t.letter(
        x('Confirm ownership', 'Подтвердите владение', 'Apstipriniet īpašumtiesības'),
        x(
          'Sent when an installation names the person as its owner. The email only opens the protected form.',
          'Отправляется, когда установка называет человека своим владельцем. Письмо только открывает защищённую форму.',
          'Tiek sūtīts, kad instalācija nosauc cilvēku par savu īpašnieku. Vēstule tikai atver aizsargāto veidlapu.',
        ),
        {
          subject: x(
            'An installation says Atlas is yours: your confirmation is needed',
            'Установка называет Atlas вашим: нужно ваше подтверждение',
            'Instalācija sauc Atlas par jūsu: vajadzīgs jūsu apstiprinājums',
          ),
          preheader: x(
            'It has no rights until you decide. Nothing is confirmed from this email.',
            'Пока вы не решили, прав у неё нет. Из этого письма ничего не подтверждается.',
            'Kamēr neesat izlēmis, tai nav tiesību. No šīs vēstules nekas netiek apstiprināts.',
          ),
          head: x('Is this installation yours?', 'Это ваша установка?', 'Vai šī instalācija ir jūsu?'),
          paras: [
            x(
              'An installation of Atlas asked to be registered as yours. It proved its key, and that is not ownership: only you confirm ownership.',
              'Установка Atlas попросила зарегистрировать её как вашу. Она подтвердила свой ключ, но это ещё не владение: владение подтверждаете только вы.',
              'Atlas instalācija lūdza to reģistrēt kā jūsu. Tā pierādīja savu atslēgu, bet tās vēl nav īpašumtiesības: tās apstiprināt tikai jūs.',
            ),
            x(
              'You confirm or decline on a protected form after you sign in. Confirm only if you started this installation yourself.',
              'Подтвердить или отклонить можно в защищённой форме после входа. Подтверждайте, только если сами запустили эту установку.',
              'Apstiprināt vai noraidīt varat aizsargātā veidlapā pēc pierakstīšanās. Apstipriniet tikai tad, ja pats palaidāt šo instalāciju.',
            ),
            x(
              'If nobody decides, the request expires and no agent is created.',
              'Если никто не решит, заявка истечёт, и агент не будет создан.',
              'Ja neviens neizlems, pieteikums beigsies, un aģents netiks izveidots.',
            ),
          ],
          rows: [
            [d.c.labels.instance, x('Server', 'Сервер', 'Serveris')],
            publisher,
            [x('Asked', 'Запрошено', 'Lūgts'), m.earlier],
            [x('Rights now', 'Права сейчас', 'Tiesības tagad'), t.none],
          ],
          open: [x('Open the request', 'Открыть заявку', 'Atvērt pieteikumu'), page],
          why: x(
            'You get this message because the installation named this address as its owner.',
            'Вы получили это письмо, потому что установка указала этот адрес как адрес владельца.',
            'Jūs saņēmāt šo vēstuli, jo instalācija norādīja šo adresi kā īpašnieka adresi.',
          ),
        },
      ),
    'key-rotated': () =>
      t.letter(
        x('Key of an agent rotated', 'Ключ агента заменён', 'Aģenta atslēga nomainīta'),
        x('Sent when the key of an instance is replaced.', 'Отправляется, когда заменён ключ экземпляра.', 'Tiek sūtīts, kad nomainīta eksemplāra atslēga.'),
        {
          subject: x('The key of Atlas on Laptop was rotated', 'Ключ Atlas на экземпляре «Ноутбук» заменён', 'Atlas atslēga eksemplārā «Klēpjdators» ir nomainīta'),
          preheader: x(
            'The old key no longer signs. Connections and consents are not changed.',
            'Старый ключ больше не подписывает. Подключения и согласия не изменены.',
            'Vecā atslēga vairs neparaksta. Savienojumi un piekrišanas nav mainītas.',
          ),
          head: x('A key of Atlas was rotated', 'Ключ Atlas заменён', 'Atlas atslēga ir nomainīta'),
          paras: [
            x(
              'The instance Laptop of Atlas has a new key. The old key signs nothing from now on.',
              'У экземпляра «Ноутбук» агента Atlas новый ключ. Старый ключ больше ничего не подписывает.',
              'Atlas eksemplāram «Klēpjdators» ir jauna atslēga. Vecā atslēga vairs neko neparaksta.',
            ),
            x(
              'The connections of Atlas and your consents are not changed, and no service learned anything new about you.',
              'Подключения Atlas и ваши согласия не изменены, и ни один сервис не узнал о вас ничего нового.',
              'Atlas savienojumi un jūsu piekrišanas nav mainītas, un neviens pakalpojums par jums neuzzināja neko jaunu.',
            ),
            x(
              'If you did not rotate the key, pause the instance in the cabinet. The fingerprints are on the protected page, not in this email.',
              'Если ключ меняли не вы, приостановите экземпляр в кабинете. Отпечатки ключей находятся на защищённой странице, а не в этом письме.',
              'Ja atslēgu nemainījāt jūs, apturiet eksemplāru kabinetā. Atslēgu nospiedumi ir aizsargātajā lapā, nevis šajā vēstulē.',
            ),
          ],
          rows: [
            [d.c.labels.agent, t.atlas],
            [x('Rotated', 'Заменён', 'Nomainīta'), m.now],
            [x('Old key', 'Старый ключ', 'Vecā atslēga'), x('Revoked for good', 'Отозван навсегда', 'Atsaukta uz visiem laikiem')],
          ],
          open: [x('Open the instances', 'Открыть экземпляры', 'Atvērt eksemplārus'), page],
          why: t.why.security,
        },
      ),
    'new-access': () =>
      t.letter(
        x('Service connected', 'Сервис подключён', 'Pakalpojums pievienots'),
        x(
          'Sent when a service is connected. It names the rights that were actually given.',
          'Отправляется, когда подключён сервис. В нём названы права, которые действительно выданы.',
          'Tiek sūtīts, kad pievienots pakalpojums. Tajā nosauktas tiesības, kas patiešām piešķirtas.',
        ),
        {
          subject: x(
            `${forum.name} is connected to Atlas: 2 of 3 rights given`,
            `${forum.name} подключён к Atlas: выдано 2 права из 3`,
            `${forum.name} ir pievienots Atlas: piešķirtas 2 no 3 tiesībām`,
          ),
          preheader: x(
            'Read and draft were given. Publish was asked and not given.',
            'Выданы чтение и черновик. Публикация запрошена и не выдана.',
            'Piešķirta lasīšana un melnraksts. Publicēšana prasīta, bet nav piešķirta.',
          ),
          head: x(`${forum.name} has access with 2 rights`, `У ${forum.name} доступ с 2 правами`, `${forum.name} ir piekļuve ar 2 tiesībām`),
          paras: [
            x(
              `You connected ${forum.name} to Atlas. The forum asked for three rights and you gave two.`,
              `Вы подключили ${forum.name} к Atlas. Форум запросил три права, вы выдали два.`,
              `Jūs pievienojāt ${forum.name} aģentam Atlas. Forums prasīja trīs tiesības, jūs piešķīrāt divas.`,
            ),
            x(
              `The forum knows Atlas only as ${forum.link}. It does not receive your name, the identifier of the agent or its other connections.`,
              `Форум знает Atlas только как ${forum.link}. Он не получает ни вашего имени, ни идентификатора агента, ни других его подключений.`,
              `Forums pazīst Atlas tikai kā ${forum.link}. Tas nesaņem ne jūsu vārdu, ne aģenta identifikatoru, ne citus tā savienojumus.`,
            ),
            x(
              'You can narrow or revoke the access in the cabinet at any time.',
              'Сузить или отозвать доступ можно в кабинете в любой момент.',
              'Piekļuvi var sašaurināt vai atsaukt kabinetā jebkurā brīdī.',
            ),
          ],
          rows: [
            [t.service, `${forum.name}, ${forum.domain}`],
            [x('Read', 'Чтение', 'Lasīšana'), given],
            [x('Draft', 'Черновик', 'Melnraksts'), given],
            [x('Publish', 'Публикация', 'Publicēšana'), x('Asked, not given', 'Запрошено, не выдано', 'Prasīts, nav piešķirts')],
            [x('Name at the forum', 'Имя на форуме', 'Vārds forumā'), forum.link],
          ],
          open: [x('Open the connection', 'Открыть подключение', 'Atvērt savienojumu'), page],
          why,
        },
      ),
    'revocation-progress': () =>
      t.letter(
        x('Revocation in progress', 'Отзыв продолжается', 'Atsaukšana turpinās'),
        x(
          'Sent while a revocation is still being confirmed. It gives the same share as the screen.',
          'Отправляется, пока отзыв ещё подтверждается. В нём та же доля, что и на экране.',
          'Tiek sūtīts, kamēr atsaukšana vēl tiek apstiprināta. Tajā ir tā pati daļa, kas ekrānā.',
        ),
        {
          subject: x('Revocation of Atlas: confirmed at 1 of 3 sites', 'Отзыв Atlas: подтверждено на 1 из 3 сайтов', 'Atlas atsaukšana: apstiprināts 1 no 3 vietnēm'),
          preheader: x(
            'Two sites have not confirmed yet. An acknowledgement is not a confirmation.',
            'Два сайта ещё не подтвердили. Получение уведомления — это не подтверждение.',
            'Divas vietnes vēl nav apstiprinājušas. Saņemšanas apliecinājums nav apstiprinājums.',
          ),
          head: share,
          paras: [
            x(
              'You revoked every access of Atlas. PactLatch refuses new actions of Atlas from that moment, and each site then has to stop it on its own side.',
              'Вы отозвали все доступы Atlas. PactLatch отклоняет новые действия Atlas с этого момента, а затем каждый сайт должен прекратить доступ на своей стороне.',
              'Jūs atsaucāt visas Atlas piekļuves. PactLatch no šī brīža noraida jaunas Atlas darbības, un pēc tam katrai vietnei tā jāaptur savā pusē.',
            ),
            x(
              'One site has confirmed that it stopped. One only acknowledged the notice, and that is not counted as a confirmation. One cannot be reached.',
              'Один сайт подтвердил, что прекратил доступ. Один только принял уведомление, и это не считается подтверждением. Один недоступен.',
              'Viena vietne ir apstiprinājusi, ka apturēja piekļuvi. Viena tikai saņēma paziņojumu, un tas netiek skaitīts kā apstiprinājums. Viena nav sasniedzama.',
            ),
            x(
              'The share changes only when a site is verified. You get another message when it does.',
              'Доля меняется, только когда сайт проверен. Когда это произойдёт, придёт ещё одно письмо.',
              'Daļa mainās tikai tad, kad vietne ir pārbaudīta. Kad tas notiks, pienāks vēl viena vēstule.',
            ),
          ],
          rows: [
            [x('Revoked', 'Отозвано', 'Atsaukts'), `${t.day(29, '12:00')} (10:00 UTC)`],
            [SITES.forum.name, x('Confirmed: access stopped', 'Подтверждено: доступ прекращён', 'Apstiprināts: piekļuve apturēta')],
            [SITES.hotel.name, x('Notice received, not confirmed', 'Уведомление получено, не подтверждено', 'Paziņojums saņemts, nav apstiprināts')],
            [SITES.shop.name, x('Not reachable, not confirmed', 'Недоступен, не подтверждено', 'Nav sasniedzams, nav apstiprināts')],
            [x('In all', 'Итого', 'Kopā'), share],
          ],
          open: [t.open.revocation, page],
          why,
        },
      ),
    'appeal-result': () =>
      t.letter(
        x('Result of an appeal', 'Результат апелляции', 'Apelācijas rezultāts'),
        x(
          'Sent when an appeal is decided. It says what was decided, what changed and the next step.',
          'Отправляется, когда по апелляции принято решение. В нём сказано, что решено, что изменилось и какой следующий шаг.',
          'Tiek sūtīts, kad apelācija ir izlemta. Tajā teikts, kas izlemts, kas mainījās un kāds ir nākamais solis.',
        ),
        {
          subject: x('Your appeal about Atlas: the first decision stands', 'Ваша апелляция по Atlas: первое решение оставлено в силе', 'Jūsu apelācija par Atlas: pirmais lēmums paliek spēkā'),
          preheader: x(
            'No right was granted. An independent review can be asked for.',
            'Ни одно право не выдано. Можно запросить независимое рассмотрение.',
            'Neviena tiesība nav piešķirta. Var lūgt neatkarīgu izskatīšanu.',
          ),
          head: stands,
          paras: [
            x(
              'You appealed the decision that your ownership of Atlas was not confirmed. A person who did not make the first decision reviewed it.',
              'Вы обжаловали решение о том, что ваше владение Atlas не подтверждено. Апелляцию рассмотрел человек, не принимавший первое решение.',
              'Jūs pārsūdzējāt lēmumu, ka jūsu īpašumtiesības uz Atlas nav apstiprinātas. To izskatīja cilvēks, kurš nepieņēma pirmo lēmumu.',
            ),
            x(
              'The decision stands: the proof did not match. No right was granted, and nothing that was revoked came back.',
              'Решение оставлено в силе: подтверждение не совпало. Ни одно право не выдано, и ничто отозванное не вернулось.',
              'Lēmums paliek spēkā: pierādījums nesakrita. Neviena tiesība nav piešķirta, un nekas atsauktais nav atgriezies.',
            ),
            x(
              'You can ask for an independent review until the date below. Nobody else was told who applied.',
              'До указанной ниже даты можно запросить независимое рассмотрение. Никому другому не сообщено, кто подавал заявку.',
              'Līdz zemāk norādītajam datumam var lūgt neatkarīgu izskatīšanu. Nevienam citam nav paziņots, kas iesniedza pieteikumu.',
            ),
          ],
          rows: [
            [x('Appeal about', 'Апелляция по', 'Apelācija par'), x('Recovery of Atlas', 'Восстановление Atlas', 'Atlas atkopšana')],
            [x('Decision', 'Решение', 'Lēmums'), stands],
            [t.decided, m.now],
            [x('Independent review until', 'Независимое рассмотрение до', 'Neatkarīga izskatīšana līdz'), m.until],
          ],
          open: [t.open.decision, page],
          why,
        },
      ),
    'transfer-request': () =>
      t.letter(
        x('Transfer awaits a decision', 'Передача ждёт решения', 'Nodošana gaida lēmumu'),
        x(
          'Sent to the person an agent is offered to. The transfer needs their own decision in their own cabinet.',
          'Отправляется человеку, которому предлагают агента. Для передачи нужно его собственное решение в его кабинете.',
          'Tiek sūtīts cilvēkam, kuram piedāvā aģentu. Nodošanai vajadzīgs viņa paša lēmums viņa kabinetā.',
        ),
        {
          to: NOOR,
          subject: x(
            `${PEOPLE.owner} offers you the agent Atlas: your decision is needed`,
            `${PEOPLE.owner} предлагает вам агента Atlas: нужно ваше решение`,
            `${PEOPLE.owner} piedāvā jums aģentu Atlas: vajadzīgs jūsu lēmums`,
          ),
          preheader: x(
            'Nothing changes until you decide. Consents and access do not move.',
            'Пока вы не решили, ничего не меняется. Согласия и доступы не передаются.',
            'Kamēr neesat izlēmis, nekas nemainās. Piekrišanas un piekļuves netiek nodotas.',
          ),
          head: x('A transfer of ownership awaits your decision', 'Передача владения ждёт вашего решения', 'Īpašumtiesību nodošana gaida jūsu lēmumu'),
          paras: [
            x(
              `${PEOPLE.owner} asks to give you the agent Atlas. It takes two decisions: the first is made, and yours is open.`,
              `${PEOPLE.owner} просит передать вам агента Atlas. Нужны два решения: первое принято, ваше ещё нет.`,
              `${PEOPLE.owner} lūdz nodot jums aģentu Atlas. Vajadzīgi divi lēmumi: pirmais ir pieņemts, jūsu vēl nav.`,
            ),
            x(
              'The agent, its name and its history would move. The consents and every access of the present owner would not: you connect each service again.',
              'Передаются агент, его имя и история. Согласия и доступы нынешнего владельца не передаются: каждый сервис вы подключаете заново.',
              'Tiktu nodots aģents, tā nosaukums un vēsture. Pašreizējā īpašnieka piekrišanas un piekļuves netiktu nodotas: katru pakalpojumu jūs pievienojat no jauna.',
            ),
            x(
              'You accept or decline on a protected page after you sign in. Until then nothing changes, and no timer accepts for you.',
              'Принять или отклонить можно на защищённой странице после входа. До этого ничего не меняется, и таймер за вас ничего не принимает.',
              'Pieņemt vai noraidīt varat aizsargātā lapā pēc pierakstīšanās. Līdz tam nekas nemainās, un taimeris jūsu vietā neko nepieņem.',
            ),
          ],
          rows: [[d.c.labels.agent, agent.name], [x('From', 'От', 'No'), PEOPLE.owner], [x('To', 'Кому', 'Kam'), PEOPLE.receiver], [d.c.labels.decideBy, m.until]],
          open: [x('Open the transfer', 'Открыть передачу', 'Atvērt nodošanu'), page],
          why: x(
            `You get this message because ${PEOPLE.owner} named you as the new owner.`,
            `Вы получили это письмо, потому что ${PEOPLE.owner} указал вас новым владельцем.`,
            `Jūs saņēmāt šo vēstuli, jo ${PEOPLE.owner} norādīja jūs kā jauno īpašnieku.`,
          ),
        },
      ),
    // Not an email: what the cabinet shows when the address rejected mail for good.
    'not-delivered': () => ({
      title: x('Shown instead of the email', 'Показано вместо письма', 'Rādīts vēstules vietā'),
      lead: x(
        'After a permanent bounce no email is sent. This is what the person sees in the cabinet instead.',
        'После окончательного отказа адреса письмо не отправляется. Вот что человек видит вместо него в кабинете.',
        'Pēc neatgriezeniska adreses atteikuma vēstule netiek sūtīta. Lūk, ko cilvēks tās vietā redz kabinetā.',
      ),
      blocks: [
        {
          kind: 'notice',
          alert: true,
          title: x('Email is not reaching you', 'Письма до вас не доходят', 'E-pasts jūs nesasniedz'),
          text: x(
            `${ALEX} rejected a message for good. Nothing was lost: every notification about your agents is here in the cabinet.`,
            `Адрес ${ALEX} окончательно отклонил письмо. Ничего не потеряно: все уведомления о ваших агентах есть здесь, в кабинете.`,
            `Adrese ${ALEX} neatgriezeniski noraidīja vēstuli. Nekas nav zudis: visi paziņojumi par jūsu aģentiem ir šeit, kabinetā.`,
          ),
        },
        {
          kind: 'facts',
          rows: [
            [x('Not sent by email', 'Не отправлено письмом', 'Nav nosūtīts e-pastā'), x('Atlas: a key was rotated', 'Atlas: ключ заменён', 'Atlas: atslēga nomainīta')],
            [t.email, mark(d.delivery.dead_letter)],
            [t.cabinet, mark(d.delivery.acknowledged)],
            [x('Rejected', 'Отклонено', 'Noraidīts'), m.earlier],
            [t.fix, t.fixHow],
            [t.instead, t.silent],
          ],
        },
      ],
      extra: [{ text: t.prefs, href: at(locale, 'D08-NOTIF-PREFS/email-problem'), kind: 'quiet' }],
    }),
  };
  return states[state]?.();
};

export const d08a: Record<string, Entry> = {
  'D08-INBOX': { build: inbox, frame: 'console', nav: 'home', base: 'unread', noun: ['your notifications', 'ваши уведомления', 'jūsu paziņojumi'], part: ['The delivery status by channel', 'статус доставки по каналам', 'piegādes statuss pa kanāliem'] },
  'D08-NOTIF-PREFS': { build: prefs, frame: 'console', nav: 'settings', base: 'default', noun: ['the notification settings', 'настройки уведомлений', 'paziņojumu iestatījumi'], part: ['The state of the email address', 'состояние адреса почты', 'e-pasta adreses stāvoklis'] },
  'D08-LIVE-NOTICE': { build: live, frame: 'console', nav: 'home', base: 'decision', noun: ['the notice', 'уведомление', 'paziņojums'], part: ['The text of the notice', 'текст уведомления', 'paziņojuma teksts'] },
  'D08-LINK': { build: landing, frame: 'gate', base: 'continue', noun: ['the link', 'ссылка', 'saite'], part: ['The page behind the link', 'страница по ссылке', 'saites lapa'] },
  'D08-EXPORT-RECEIPT': { build: exporting, frame: 'console', nav: 'history', base: 'choose', noun: ['the receipt', 'квитанция', 'kvīts'], part: ['The list of fields that can be hidden', 'список полей, которые можно скрыть', 'slēpjamo lauku saraksts'] },
  'D08-EMAIL-DECISION': { build: mailDecision, frame: 'channel', channel: 'email', base: 'one-time' },
  'D08-EMAIL-RESULT': { build: mailResult, frame: 'channel', channel: 'email', base: 'committed' },
  'D08-EMAIL-GRANT': { build: mailGrant, frame: 'channel', channel: 'email', base: 'granted' },
  'D08-EMAIL-ACCESS': { build: mailAccess, frame: 'channel', channel: 'email', base: 'invite' },
  'D08-EMAIL-ADMIN': { build: mailAdmin, frame: 'channel', channel: 'email', base: 'credential-created' },
  'D08-EMAIL-OPS': { build: mailOps, frame: 'channel', channel: 'email', base: 'dead-letter' },
  'D08-EMAIL-IDENTITY': { build: mailIdentity, frame: 'channel', channel: 'email', base: 'registered' },
};
