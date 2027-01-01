// D08, first part: the notification center, its settings, a notice over an open screen, the landing of a link from a message,
// the export of a receipt, and every email. A state is said with the words of deal.ts in every channel.
// Every name, address, amount and moment is fictional.
import { SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Link, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Say } from '../spec';
import { ORG, PEOPLE, frame as shell, standard as shared, trace, when } from './common';
import { noAck } from './d01b';
import { OPS_IDS, POLICY } from './ops';
import { GRANT_LEFT, HOTEL_LIMIT, IDS, ITEMS, deal, mark, type State } from './deal';

const FROM = 'PactLatch <notify@pactlatch.example>';
const ALEX = 'alex@fernhill.example';
const IDRIS = 'idris@fernhill.example';
// The appeal about the late confirmation of Paper Lantern, 30 December 2026.
const APPEAL = 'APL-0462';
const ELIN = 'elin@fernhill.example';
const MARA = 'mara@fernhill.example';
const NOOR = 'noor@haddad.example';
// The version of Atlas that was installed on the laptop on 3 November.
export const FIRST = '1.9';
// A link works once, so each message carries its own. The first one is the link the landing page shows in its address.
export const linkOf = (pair: string) => `https://pactlatch.example/l/lnk_${pair === 'D08-EMAIL-DECISION/one-time' ? '8q2v5n' : trace(pair).slice(4, 10)}`;
const FILE = `receipt-${IDS.receipt}.json`;
// What the record of the airline shows in the mismatch scene, in minor units of EUR.
const OBSERVED = 21300;
// What both bookings of the grant at Linnet Air came to by 14:20 EET, in minor units of EUR: the sum of D12-GRANT/budget-low.
const GRANT_USED = 22600;

// The fields a masked copy hides, named once: the choice, the masked file and the terminal count them from this list.
export const hiddenFields = (locale: Locale): string[] => {
  const x = say3(locale);
  return [x('who decided', 'кто решил', 'kas izlēma'), x('booking reference', 'номер брони', 'rezervācijas numurs'), x('amount', 'сумма', 'summa'), x('request at the airline', 'запрос в авиакомпании', 'pieprasījums aviokompānijā')];
};
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
// The longest identifier the contract allows: 128 characters of ASCII letters, digits and ._:- with no place to break. A channel must carry it whole.
export const LONG_ID = IDS.long;
// K01: what one site did with a revocation, in the same words in the email and in the terminal. The code is what a script reads.
export const revocationWords = (locale: Locale) => {
  const x = say3(locale);
  return {
    stored: { code: 'stored', text: x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts') },
    applied: { code: 'applied', text: x('Applied, not verified', 'Применено, не проверено', 'Piemērots, nav pārbaudīts') },
    verified: { code: 'verified', text: x('Verified: access ended', 'Проверено: доступ прекращён', 'Pārbaudīts: piekļuve izbeigta') },
    unreachable: { code: 'unreachable', text: x('Offline: notice not delivered', 'Не в сети: уведомление не доставлено', 'Bezsaistē: paziņojums nav piegādāts') },
    overdue: { code: 'overdue', text: x('Overdue: not confirmed in 30 seconds', 'Просрочено: не подтверждено за 30 секунд', 'Kavēts: nav apstiprināts 30 sekundēs') },
    // The limit of 30 seconds after 12:00 EET, for a site that has not confirmed yet.
    late: x('Overdue since 12:00:30 EET', 'Просрочено с 12:00:30 EET', 'Kavēts kopš 12:00:30 EET'),
    // The one request that had left before the revocation.
    hold: x(`a request to hold a room at ${SITES.hotel.name}`, `запрос на бронь номера в ${SITES.hotel.name}`, `pieprasījums rezervēt numuru ${SITES.hotel.name}`),
    share: (n: number) => x(`Confirmed at ${n} of 3 sites`, `Подтверждено на ${n} из 3 сайтов`, `Apstiprināts ${n} no 3 vietnēm`),
    // The one moment of the revocation of Atlas, in every channel.
    at: x('30 Dec 2026, 12:00 EET (10:00 UTC)', '30 декабря 2026, 12:00 EET (10:00 UTC)', '2026. gada 30. decembrī, 12:00 EET (10:00 UTC)'),
  };
};

interface Letter {
  subject: string;
  preheader: string;
  head: string;
  paras: string[];
  // 'now' marks the value that is in force, beside the one it replaces.
  rows?: [string, string, 'now'?][];
  // What the reader needs first stands first: the terms before the explanation, or the other way round.
  order?: ('paras' | 'rows' | 'action')[];
  // The button and where it leads; a message that only reports has none.
  open?: [text: string, href: string, url?: string];
  why: string;
  to?: string;
  // The second line of the foot, when the link is not the usual one.
  link?: string;
  // The person cannot switch this message off, so its foot names no settings.
  fixed?: boolean;
}

const words = (locale: Locale, pair = '') => {
  const x = say3(locale);
  const d = deal(locale);
  const once = x(
    'The link opens the page only after you sign in. It works once, for 24 hours. Nothing can be approved from this email.',
    'Ссылка открывает страницу только после входа. Она действует один раз, 24 часа. Из письма ничего нельзя одобрить.',
    'Saite atver lapu tikai pēc pierakstīšanās. Tā darbojas vienreiz, 24 stundas. No vēstules neko nevar apstiprināt.',
  );
  const settings = x(
    'Choose which emails you get: pactlatch.example/me/settings/notifications',
    'Какие письма приходят, выбираете вы: pactlatch.example/me/settings/notifications',
    'Kuras vēstules saņemt, izvēlaties jūs: pactlatch.example/me/settings/notifications',
  );
  return {
    d,
    m: when(locale),
    day: (n: number, time: string) => x(`${n} Dec 2026, ${time} EET`, `${n} декабря 2026, ${time} EET`, `2026. gada ${n}. decembrī, ${time} EET`),
    // The day Atlas was installed on the laptop and asked for its owner.
    joined: (time: string) => x(`3 Nov 2026, ${time} EET`, `3 ноября 2026, ${time} EET`, `2026. gada 3. novembrī, ${time} EET`),
    limit: money(airline.limit, locale),
    atlas: x(`${agent.name}, instance Laptop`, `${agent.name}, экземпляр «Ноутбук»`, `${agent.name}, eksemplārs «Klēpjdators»`),
    recipient: `${d.recipient.name}, ${d.recipient.domain}`,
    first: x(`${d.agreed}, every fee included`, `${d.agreed}, все сборы включены`, `${d.agreed}, visas nodevas iekļautas`),
    left: money(GRANT_LEFT, locale),
    grantFor: x(`${money(airline.limit, locale)} for the whole period`, `${money(airline.limit, locale)} на весь срок`, `${money(airline.limit, locale)} visam termiņam`),
    total: x(`${d.now}, every fee included`, `${d.now}, все сборы включены`, `${d.now}, visas nodevas iekļautas`),
    cabinet: x('In your account', 'В кабинете', 'Kabinetā'),
    email: x('Email', 'Почта', 'E-pasts'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    org: x('Organization', 'Организация', 'Organizācija'),
    env: x('Environment', 'Среда', 'Vide'),
    test: shell(locale).env.test,
    inTest: [x('Environment', 'Среда', 'Vide'), shell(locale).env.test] as [string, string],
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
      'Решение принимается на защищённой странице после входа. Там можно одобрить, отказаться или попросить другие условия.',
      'Lēmumu pieņemat aizsargātā lapā pēc pierakstīšanās. Tur varat apstiprināt, atteikties vai lūgt citus noteikumus.',
    ),
    // The foot of an email that carries a decision: its link lives as long as the decision does.
    untilDeadline: (time: string) =>
      x(
        `The link opens the page only after you sign in. It works once, until the deadline: ${time}. Nothing can be approved from this email.`,
        `Ссылка открывает страницу только после входа. Она действует один раз, до срока решения: ${time}. Из письма ничего нельзя одобрить.`,
        `Saite atver lapu tikai pēc pierakstīšanās. Tā darbojas vienreiz, līdz lēmuma termiņam: ${time}. No vēstules neko nevar apstiprināt.`,
      ),
    // The kinds of event a person hears about, by the role the person holds in them.
    kinds: {
      decision: x('A decision is needed', 'Нужно решение', 'Vajadzīgs lēmums'),
      result: x('Result of an operation', 'Результат операции', 'Operācijas rezultāts'),
      access: x('Access and grants', 'Доступ и поручения', 'Piekļuve un pilnvarojumi'),
      agent: x('Registration and ownership', 'Регистрация и владение', 'Reģistrācija un īpašumtiesības'),
      appeal: x('Appeals and disputes', 'Апелляции и споры', 'Apelācijas un strīdi'),
      member: x(`Your role at ${ORG.name}`, `Ваша роль в ${ORG.name}`, `Jūsu loma ${ORG.name}`),
      staff: x(`Operations and administration of ${ORG.name}`, `Операции и администрирование ${ORG.name}`, `${ORG.name} operācijas un administrēšana`),
      security: x('Security', 'Безопасность', 'Drošība'),
    },
    open: {
      decision: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu'),
      terms: x('Open the new terms', 'К новым условиям', 'Atvērt noteikumus'),
      result: x('Open the result', 'Открыть результат', 'Atvērt rezultātu'),
      grant: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'),
      revocation: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukumu'),
      console: x('Open in the console', 'Открыть в консоли', 'Atvērt konsolē'),
    },
    why: {
      owner: x('You get this message because you own the agent Atlas.', 'Вы получили это письмо, потому что вы владелец агента Atlas.', 'Jūs saņēmāt šo vēstuli, jo esat aģenta Atlas īpašnieks.'),
      member: x(`You get this message because you are a member of ${ORG.name}.`, `Вы получили это письмо как участник ${ORG.name}.`, `Jūs saņēmāt šo vēstuli kā ${ORG.name} dalībnieks.`),
      admin: x(`You get this message because you own or administer ${ORG.name}.`, `Вы получили это письмо как владелец или администратор ${ORG.name}.`, `Jūs saņēmāt šo vēstuli kā ${ORG.name} īpašnieks vai administrators.`),
      ops: x(`You get this message because you are on duty for the operations of ${ORG.name}.`, `Вы получили это письмо как дежурный по операциям ${ORG.name}.`, `Jūs saņēmāt šo vēstuli kā ${ORG.name} operāciju dežurants.`),
      asked: x('You get this message because you asked for this export.', 'Вы получили это письмо, потому что запросили этот экспорт.', 'Jūs saņēmāt šo vēstuli, jo pieprasījāt šo eksportu.'),
      security: x('You get this message because security notices cannot be switched off.', 'Вы получили это письмо, потому что уведомления о безопасности нельзя отключить.', 'Jūs saņēmāt šo vēstuli, jo drošības paziņojumus nevar izslēgt.'),
    },
    // One row of an email for one of the facts a result keeps apart, in the word people read. The stable code belongs to the terminal and the file.
    row: {
      action: (state: State): [string, string] => [d.axes.action, state.text],
      check: (state: State): [string, string] => [d.axes.check, state.text],
      delivery: (state: State): [string, string] => [x('Receipt delivery', 'Доставка квитанции', 'Kvīts piegāde'), state.text],
      // A required fact of a flight: no result of it is complete without this row.
      ticket: (at: string): [string, string] => [d.stages.ticket, `${d.stages.issued.text}: ${at}`],
    },
    letter: (title: string, lead: string, l: Letter): AppSpec => ({
      title,
      lead,
      blocks: [
        {
          kind: 'mail',
          from: FROM,
          to: l.to ?? ALEX,
          subject: l.subject,
          preheader: l.preheader,
          head: l.head,
          paras: l.paras,
          rows: l.rows,
          action: l.open ? { text: l.open[0], href: l.open[1], url: l.open[2] ?? linkOf(pair) } : undefined,
          order: l.order,
          foot: [l.why, ...(l.open ? [l.link ?? once] : []), ...(l.to || l.fixed ? [] : [settings])],
        },
      ],
    }),
  };
};

const inbox: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const title = x('Notifications', 'Уведомления', 'Paziņojumi');
  const fresh: Cell = { text: x('New', 'Новое', 'Jauns'), tone: 'lit' };
  const seen = x('Read', 'Прочитано', 'Izlasīts');
  const showAll = x('Show all', 'Показать все', 'Rādīt visus');
  const unreadOnly = x('Unread only', 'Только непрочитанные', 'Tikai nelasītie');
  const markRead: Say = { text: x('Mark all as read', 'Отметить все прочитанными', 'Atzīmēt visus kā izlasītus'), kind: 'quiet' };
  // The short name of each notification is its link; what it is about stands under it.
  const names = {
    ticket: x('Flight ticket issued', 'Билет на рейс выпущен', 'Lidojuma biļete izdota'),
    flight: x('Flight booked', 'Рейс забронирован', 'Lidojums rezervēts'),
    hotel: x('Hotel booked', 'Отель забронирован', 'Viesnīca rezervēta'),
    book: x('Guidebook ordered', 'Путеводитель заказан', 'Ceļvedis pasūtīts'),
    changed: x('Flight terms changed', 'Условия рейса изменились', 'Lidojuma noteikumi mainījās'),
    asked: x('Flight: decision needed', 'Рейс: нужно решение', 'Lidojums: vajadzīgs lēmums'),
    signin: x('New sign-in', 'Новый вход', 'Jauna pierakstīšanās'),
    registered: x('Atlas registered', 'Atlas зарегистрирован', 'Atlas reģistrēts'),
  };
  type Kind = 'decision' | 'result' | 'access' | 'agent' | 'security';
  // One notification: what happened as the link to its object, with what it is about, whether it was read, the time. The keys are what the filter matches.
  const entry = (kind: Kind, what: string, id: string, about: string, time: string, unread: boolean, status?: Cell): Row => ({
    cells: [[{ text: what, href: w.to(id) }, { text: about, part: true }], status ?? (unread ? fresh : seen), time],
    keys: { kind, read: unread ? 'new' : 'read' },
  });
  const ticket = (unread: boolean) => entry('result', names.ticket, 'open-ticket', d.stages.record.ticket, d.at.issued, unread);
  // At 14:13 the booking and the charge are read and the ticket is not: the facts match only once it is.
  const partly = x('Booking and charge match', 'Бронь и списание совпадают', 'Rezervācija un maksājums sakrīt');
  const result = (unread: boolean, time = d.at.observed, check = partly) => entry('result', names.flight, 'open', `${d.recipient.name}, ${d.now}. ${check}`, time, unread);
  const hotel = (unread: boolean) => entry('result', names.hotel, 'open-hotel', `${d.items.hotel}, ${money(ITEMS.hotel, locale)}. ${d.check.match.text}`, t.day(29, '14:09'), unread);
  const book = () => entry('result', names.book, 'open-book', `${d.shop.name}, ${money(ITEMS.book, locale)}. ${d.check.match.text}`, t.day(29, '14:05'), false);
  const changed = () =>
    entry('decision', names.changed, 'open-terms', x(`Total ${d.now} instead of ${d.agreed}. Nothing was charged`, `Итого ${d.now} вместо ${d.agreed}. Ничего не списано`, `Kopā ${d.now}, nevis ${d.agreed}. Nekas nav iekasēts`), d.at.changed, false);
  const offered = () => entry('decision', names.asked, 'open-terms', `${d.recipient.name}, ${d.agreed}`, d.at.offered, false);
  const device = () => entry('security', names.signin, 'open-device', x('Phone, Riga', 'Телефон, Рига', 'Tālrunis, Rīga'), m.yesterday, false);
  const registered = () => entry('agent', names.registered, 'open-agent', x('No access to any service at that moment', 'Доступа к сервисам на тот момент не было', 'Tobrīd bez piekļuves pakalpojumiem'), m.registered, false);
  // One list for every state of the page: only the read marks differ.
  const everything = (unread: boolean) => [ticket(unread), result(unread), hotel(unread), changed(), book(), offered(), device(), registered()];
  // The filter by kind and by read or not. It works on the table under it, and the page is drawn already filtered.
  const filter = (kind: string, read: string, clear: Link): Block => ({
    kind: 'filter',
    label: x('Filter the notifications', 'Фильтр уведомлений', 'Paziņojumu filtrs'),
    said: x('{n} of {all} shown, the newest first', 'Показано {n} из {all}, сначала новые', 'Rādīti {n} no {all}, jaunākie vispirms'),
    fields: [
      {
        name: 'kind',
        label: x('Kind of event', 'Вид события', 'Notikuma veids'),
        value: kind,
        options: [['', x('Every kind', 'Все виды', 'Visi veidi')], ['decision', t.kinds.decision], ['result', t.kinds.result], ['access', t.kinds.access], ['agent', t.kinds.agent], ['security', t.kinds.security]],
      },
      {
        name: 'read',
        label: x('Read or new', 'Прочитанные или новые', 'Izlasītie vai jaunie'),
        value: read,
        options: [['', x('All', 'Все', 'Visi')], ['new', x('New', 'Новые', 'Jaunie')], ['read', x('Read', 'Прочитанные', 'Izlasītie')]],
      },
    ],
    clear,
    none: {
      title: x('Nothing matches the filter', 'Под фильтр ничего не подходит', 'Filtram nekas neatbilst'),
      text: x('No notification was deleted. Change the filter to see the others.', 'Ни одно уведомление не удалено. Измените фильтр, чтобы увидеть остальные.', 'Neviens paziņojums nav dzēsts. Mainiet filtru, lai redzētu pārējos.'),
      action: clear,
    },
  });
  const list = (rows: Row[]): Block => ({
    kind: 'table',
    caption: x('Your notifications', 'Ваши уведомления', 'Jūsu paziņojumi'),
    head: [x('Notification', 'Уведомление', 'Paziņojums'), x('State', 'Состояние', 'Stāvoklis'), x('Time', 'Время', 'Laiks')],
    rows,
  });
  const toAll = (): Link => w.link('all', showAll, 'quiet');
  // Nothing is filtered on these pages: clearing leads to the page itself.
  const plain = (of: string): Link => ({ text: showAll, href: w.state(of), kind: 'quiet' });
  const states: Record<string, () => AppSpec> = {
    unread: () => ({
      title,
      lead: x(
        'Three notifications are new. Opening one marks it as read and changes nothing in what it reports.',
        'Три уведомления новые. Открытие отмечает уведомление прочитанным и ничего не меняет в том, о чём оно сообщает.',
        'Trīs paziņojumi ir jauni. Atvēršana atzīmē paziņojumu kā izlasītu un nemaina to, par ko tas ziņo.',
      ),
      blocks: [filter('', 'new', toAll()), list(everything(true))],
      acts: { 'mark-read': markRead },
    }),
    all: () => ({
      title,
      lead: x(
        'New and read together. Reading one changes nothing in what it reports.',
        'Новые и прочитанные вместе. Прочтение ничего не меняет в том, о чём уведомление сообщает.',
        'Jaunie un izlasītie kopā. Izlasīšana nemaina to, par ko paziņojums ziņo.',
      ),
      blocks: [filter('', '', plain('all')), list(everything(true))],
      acts: { unread: { text: unreadOnly, kind: 'quiet' }, 'mark-read': markRead, delivery: { text: x('Delivery by channel', 'Доставка по каналам', 'Piegāde pa kanāliem'), kind: 'quiet' } },
    }),
    read: () => ({
      title,
      lead: x(
        'Nothing here is new. Marking as read changes nothing in what a notification reports.',
        'Новых уведомлений нет. Отметка о прочтении ничего не меняет в том, о чём уведомление сообщает.',
        'Jaunu paziņojumu nav. Atzīme par izlasīšanu nemaina to, par ko paziņojums ziņo.',
      ),
      blocks: [
        { kind: 'toast', text: x('3 notifications marked as read.', 'Отмечено прочитанными: 3.', 'Kā izlasīti atzīmēti: 3.'), action: w.link('undo', x('Undo', 'Отменить', 'Atsaukt')) },
        filter('', '', plain('read')),
        list(everything(false)),
      ],
    }),
    decision: () => ({
      title,
      lead: x(
        'One notification needs your decision. It opens the protected form: nothing is approved from this list.',
        'Одно уведомление требует вашего решения. Оно открывает защищённую форму: из этого списка ничего не одобряется.',
        'Viens paziņojums prasa jūsu lēmumu. Tas atver aizsargāto veidlapu: no šī saraksta nekas netiek apstiprināts.',
      ),
      blocks: [
        filter('', '', plain('decision')),
        list([
          entry('decision', names.asked, 'open', `${d.recipient.name}, ${t.first}`, d.at.offered, true, {
            text: d.action.awaiting_approval.text,
            tone: 'alert',
            note: x(`Decide by ${d.at.decideBy}`, `Решить до ${d.at.decideBy}`, `Lēmuma termiņš: ${d.at.decideBy}`),
          }),
          device(),
          registered(),
        ]),
      ],
    }),
    // The branch of a lost answer: the booking was found at 14:20, and the receipt was received at 14:25 after a resend.
    grouped: () => ({
      title,
      lead: x(
        'Three events of one delivery are one notification, and it says how many events it stands for.',
        'Три события одной доставки — это одно уведомление, и в нём сказано, сколько событий за ним стоит.',
        'Trīs vienas piegādes notikumi ir viens paziņojums, un tajā pateikts, cik notikumu aiz tā ir.',
      ),
      blocks: [
        filter('', '', plain('grouped')),
        list([
          {
            cells: [
              [
                {
                  text: x('Receipt delivered', 'Квитанция доставлена', 'Kvīts piegādāta'),
                  href: w.to('open'),
                  note: x('3 events: issued, sent again, received', '3 события: выпущена, отправлена снова, получена', '3 notikumi: izdota, nosūtīta vēlreiz, saņemta'),
                },
                { text: x(`${d.recipient.name}. The flight was booked once`, `${d.recipient.name}. Рейс забронирован один раз`, `${d.recipient.name}. Lidojums rezervēts vienreiz`), part: true },
              ],
              fresh,
              t.day(29, '14:25'),
            ],
            keys: { kind: 'result', read: 'new' },
          },
          result(true, t.day(29, '14:20'), d.check.match.text),
          hotel(false),
          changed(),
          book(),
          offered(),
          device(),
          registered(),
        ]),
      ],
    }),
    delivery: () => {
      const shown: Cell = { text: x('Shown', 'Показано', 'Parādīts'), tone: 'held' };
      const handed: Cell = { text: x('Handed to the mail server', 'Передано почтовому серверу', 'Nodots pasta serverim'), tone: 'open' };
      return {
        title,
        lead: x(
          'Delivery says whether a notification reached a channel. It never changes what happened in the operation.',
          'Доставка говорит, дошло ли уведомление до канала. Она не меняет того, что произошло в операции.',
          'Piegāde pasaka, vai paziņojums sasniedza kanālu. Tā nemaina to, kas notika operācijā.',
        ),
        blocks: [
          {
            kind: 'table',
            caption: x('3 of 8 notifications, the delivery in each channel', '3 из 8 уведомлений, доставка в каждом канале', '3 no 8 paziņojumiem, piegāde katrā kanālā'),
            head: [x('Notification', 'Уведомление', 'Paziņojums'), t.cabinet, t.email],
            rows: [
              { cells: [{ text: names.flight, note: d.at.observed }, shown, handed] },
              { cells: [{ text: names.asked, note: d.at.offered }, shown, handed] },
              {
                cells: [
                  { text: names.signin, note: m.yesterday },
                  shown,
                  { text: d.delivery.dead_letter.text, tone: 'alert', note: x('The mailbox was full, and the retries ended', 'Почтовый ящик был переполнен, повторы закончились', 'Pastkaste bija pilna, un atkārtojumi beidzās') },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: x(
              'A mail program reports nothing back, so an email is never shown as received or read. A personal account has no webhook: an organization sets those in its console.',
              'Почтовая программа ничего не сообщает в ответ, поэтому письмо никогда не показано как полученное или прочитанное. У личного кабинета нет вебхука: их настраивает организация в своей консоли.',
              'Pasta programma neko neziņo atpakaļ, tāpēc vēstule nekad netiek rādīta kā saņemta vai izlasīta. Personīgajam kabinetam nav tīmekļa āķa: tos organizācija iestata savā konsolē.',
            ),
          },
        ],
        acts: { prefs: t.prefs, all: { text: x('Back to the notifications', 'К уведомлениям', 'Atpakaļ uz paziņojumiem'), kind: 'quiet' } },
      };
    },
    'filtered-empty': () => ({
      title,
      lead: x(
        'The filter is: access and grants, unread only.',
        'Фильтр: доступ и поручения, только непрочитанные.',
        'Filtrs: piekļuve un pilnvarojumi, tikai nelasītie.',
      ),
      blocks: [filter('access', 'new', toAll()), list(everything(true))],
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
      acts: { prefs: { text: t.prefs, kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const prefs: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const { d, m } = t;
  const title = t.prefs;
  const bounced = t.day(29, '14:20');
  const both = x('Account and email', 'Кабинет и письмо', 'Kabinets un e-pasts');
  const app = x('Account only', 'Только кабинет', 'Tikai kabinets');
  const options: [string, string][] = [['both', both], ['app', app]];
  const kinds = t.kinds;
  const fixed = x('Cannot be switched off', 'Нельзя отключить', 'Nevar izslēgt');
  const inConsole = x('Set in the console of the organization', 'Задаётся в консоли организации', 'Iestata organizācijas konsolē');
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
        'Choose where each kind of event reaches you. Your account always shows all of them.',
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
            {
              name: 'decision',
              label: kinds.decision,
              options,
              value: 'both',
              hint: x(
                'You decide for your agent: an action waits for you, its terms changed, or its deadline is close.',
                'Вы решаете за своего агента: действие ждёт вас, его условия изменились или срок близок.',
                'Jūs lemjat sava aģenta vietā: darbība gaida jūs, mainījās tās noteikumi vai tuvojas termiņš.',
              ),
            },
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
              value: 'both',
              hint: x(
                'A service was connected, a grant was given, nearly used, expired or revoked, or a site confirmed a revocation.',
                'Подключён сервис, поручение выдано, почти исчерпано, истекло или отозвано либо сайт подтвердил отзыв.',
                'Pievienots pakalpojums, pilnvarojums piešķirts, gandrīz iztērēts, beidzies vai atsaukts, vai vietne apstiprināja atsaukumu.',
              ),
            },
            {
              name: 'agent',
              label: kinds.agent,
              options,
              value: 'both',
              hint: x(
                'You own an agent: it was registered, somebody asks you to confirm or to take over its ownership.',
                'Вы владеете агентом: он зарегистрирован, вас просят подтвердить владение или принять его.',
                'Jums pieder aģents: tas ir reģistrēts, jūs lūdz apstiprināt īpašumtiesības vai tās pārņemt.',
              ),
            },
            {
              name: 'appeal',
              label: kinds.appeal,
              options,
              value: 'both',
              hint: x(
                'You opened an appeal or a dispute, and it moved to another stage or was decided.',
                'Вы подали апелляцию или открыли спор, и он перешёл на другой этап либо по нему принято решение.',
                'Jūs iesniedzāt apelāciju vai pieteicāt strīdu, un tas pārgāja citā posmā vai ir izlemts.',
              ),
            },
            {
              name: 'member',
              label: kinds.member,
              options,
              value: 'both',
              hint: x(
                'You are a member there: you were invited, or your role changed.',
                'Вы участник организации: вас пригласили или ваша роль изменилась.',
                'Jūs esat organizācijas dalībnieks: jūs uzaicināja vai mainījās jūsu loma.',
              ),
            },
            {
              name: 'staff',
              label: kinds.staff,
              value: inConsole,
              readonly: true,
              hint: x(
                'Sent to administrators and to the people on duty, by email and by webhook. An administrator sets both in the console, not here.',
                'Приходят администраторам и дежурным, письмом и через вебхук. И то и другое администратор настраивает в консоли, не здесь.',
                'Saņem administratori un dežuranti, e-pastā un ar tīmekļa āķi. Abus administrators iestata konsolē, nevis šeit.',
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
            [kinds.access, both],
            [kinds.agent, both],
            [kinds.appeal, both],
            [kinds.member, both],
            [kinds.staff, inConsole],
            [kinds.security, [both, fixed]],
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
            `${ALEX} rejected a message for good on ${bounced}, so email to it is paused. Every notification still arrives in your account, and none was lost.`,
            `Адрес ${ALEX} окончательно отклонил письмо ${bounced}, поэтому отправка писем на него приостановлена. Все уведомления по-прежнему приходят в кабинет, ни одно не потеряно.`,
            `Adrese ${ALEX} ${bounced} neatgriezeniski noraidīja vēstuli, tāpēc e-pasta sūtīšana uz to ir apturēta. Visi paziņojumi joprojām pienāk kabinetā, neviens nav zudis.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.email, mark(d.delivery.dead_letter)],
            [x('The message it rejected', 'Отклонённое письмо', 'Noraidītā vēstule'), [`${x('Flight booked', 'Рейс забронирован', 'Lidojums rezervēts')}, ${d.at.observed}`, x('It is in your notifications', 'Оно есть в ваших уведомлениях', 'Tas ir jūsu paziņojumos')]],
            [t.cabinet, [{ text: x('Shown', 'Показано', 'Parādīts'), tone: 'held' }, x('Every kind of event', 'Все виды событий', 'Visi notikumu veidi')]],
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
  const s = shared(locale);
  const t = words(locale);
  const { d } = t;
  const home = shell(locale).items.home;
  const offer = `${d.what}, ${d.recipient.name}`;
  const agentRow: [string, Cell] = [d.c.labels.agent, t.atlas];
  const grant: [string, Cell] = [
    x('Grant in force', 'Действующее поручение', 'Spēkā esošs pilnvarojums'),
    x(`${d.recipient.name}: flights, ${t.left} left of ${t.limit}`, `${d.recipient.name}: перелёты, осталось ${t.left} из ${t.limit}`, `${d.recipient.name}: lidojumi, atlicis ${t.left} no ${t.limit}`),
  ];
  const waiting: [string, Cell[]] = [x('Waiting for you', 'Ждёт вас', 'Gaida jūs'), [offer, mark(d.action.awaiting_approval)]];
  const close = x('Close the notice', 'Закрыть уведомление', 'Aizvērt paziņojumu');
  const soon = x('2 minutes left', 'Осталось 2 минуты', 'Atlikušas 2 minūtes');
  type Said = { title: string; text: string; alert?: boolean };
  // The page the person was on, the notice under the object it is about, then what the notice offers: the way to the object and the way to close it.
  const page = (title: string, rows: [string, Cell | Cell[]][], said: Said, open: Link): AppSpec => ({
    title,
    blocks: [
      { kind: 'facts', rows },
      { kind: 'notice', alert: said.alert, title: said.title, text: said.text, dismiss: { text: close, href: w.to('dismiss') } },
      { kind: 'acts', links: [open] },
    ],
  });
  const asked: Said = {
    alert: true,
    title: `${d.action.awaiting_approval.text}: ${offer}`,
    text: x(
      `${t.first}. Decide by ${d.at.decideBy}: after that the request expires and nothing is done.`,
      `${t.first}. Решить до ${d.at.decideBy}: после этого запрос истечёт, и ничего не будет сделано.`,
      `${t.first}. Lēmuma termiņš: ${d.at.decideBy}. Pēc tam pieprasījums beigsies, un nekas netiks darīts.`,
    ),
  };
  // The same page when it cannot be acted on: the notice stays readable, and its button says why it is not available.
  const held = (title: string, text: string, alert: boolean, out: Link, off: string): AppSpec => ({
    title: home,
    top: [{ kind: 'notice', alert, title, text, action: out, button: true }],
    blocks: [
      { kind: 'facts', rows: [agentRow, grant, waiting] },
      { kind: 'notice', title: asked.title, text: asked.text },
      { kind: 'acts', links: [{ text: t.open.decision, href: w.state('decision'), kind: 'primary', off }] },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    decision: () => page(home, [agentRow, grant, waiting], asked, w.link('open', t.open.decision, 'primary')),
    revised: () =>
      page(
        x(`Flight at ${d.recipient.name}: ${d.agreed} in total`, `Рейс ${d.recipient.name}: всего ${d.agreed}`, `${d.recipient.name} lidojums: kopā ${d.agreed}`),
        [
          agentRow,
          [d.c.labels.flight, d.route],
          [d.c.terms.total, x(`${d.agreed}, revision 1, ${d.at.offered}`, `${d.agreed}, версия условий 1, ${d.at.offered}`, `${d.agreed}, 1. noteikumu versija, ${d.at.offered}`)],
        ],
        {
          alert: true,
          title: x(`The terms changed: total ${d.now} instead of ${d.agreed}`, `Условия изменились: итого ${d.now} вместо ${d.agreed}`, `Noteikumi mainījās: kopā ${d.now}, nevis ${d.agreed}`),
          text: x(
            `Nothing was charged. The page shows the earlier terms until you open the new ones. Decide by ${d.at.decideBy}.`,
            `Ничего не списано. На странице прежние условия, пока вы не откроете новые. Решить до ${d.at.decideBy}.`,
            `Nekas nav iekasēts. Lapā ir iepriekšējie noteikumi, līdz atvērsiet jaunos. Lēmuma termiņš: ${d.at.decideBy}.`,
          ),
        },
        w.link('review', x('Review the new terms', 'Посмотреть новые условия', 'Skatīt jaunos noteikumus'), 'primary'),
      ),
    // The branch of a lost answer: the person is on the first page of the account when the receipt is received at 14:25.
    delivered: () =>
      page(
        home,
        [agentRow, grant, [x('Latest operation', 'Последняя операция', 'Pēdējā operācija'), [offer, mark(d.action.committed)]]],
        {
          title: x(`${d.recipient.name} received the receipt`, `${d.recipient.name} получила квитанцию`, `${d.recipient.name} saņēma kvīti`),
          text: x(
            `Received ${t.day(29, '14:25')}, after a resend. The flight was booked once and nothing was repeated.`,
            `Получена ${t.day(29, '14:25')}, после повторной отправки. Рейс забронирован один раз, ничего не повторялось.`,
            `Saņemta ${t.day(29, '14:25')}, pēc atkārtotas nosūtīšanas. Lidojums rezervēts vienreiz, nekas nav atkārtots.`,
          ),
        },
        w.link('open', t.open.result, 'quiet'),
      ),
    expiring: () =>
      page(
        home,
        [agentRow, waiting, [d.c.labels.decideBy, [d.at.decideBy, { text: soon, tone: 'alert' }]]],
        {
          alert: true,
          title: `${soon}: ${offer}`,
          text: x(
            `${t.total}. Without your answer the request expires and nothing is done.`,
            `${t.total}. Без вашего ответа запрос истечёт, и ничего не будет сделано.`,
            `${t.total}. Bez jūsu atbildes pieprasījums beigsies, un nekas netiks darīts.`,
          ),
        },
        w.link('open', t.open.decision, 'primary'),
      ),
    dismissed: () => ({
      title: home,
      lead: x(
        'You closed the notice. Closing decides nothing: the request still waits.',
        'Вы закрыли уведомление. Закрытие ничего не решает: запрос по-прежнему ждёт.',
        'Jūs aizvērāt paziņojumu. Aizvēršana neko neizlemj: pieprasījums joprojām gaida.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [agentRow, waiting, [d.c.labels.decideBy, d.at.decideBy], [x('The notice', 'Уведомление', 'Paziņojums'), x('Closed here; kept in your notifications', 'Закрыто здесь; сохранено в ваших уведомлениях', 'Aizvērts šeit; saglabāts jūsu paziņojumos')]],
        },
      ],
      acts: { open: t.open.decision, inbox: { text: x('Open the notifications', 'Открыть уведомления', 'Atvērt paziņojumus'), kind: 'quiet' } },
    }),
    stale: () =>
      held(
        s.stale.title,
        x(
          'The deadline in the notice may have passed. Refresh to see whether the decision still waits.',
          'Срок из уведомления мог уже пройти. Обновите страницу, чтобы увидеть, ждёт ли ещё решение.',
          'Paziņojumā norādītais termiņš var būt pagājis. Atsvaidziniet, lai redzētu, vai lēmums vēl gaida.',
        ),
        true,
        w.link('refresh', s.acts.refresh, 'quiet'),
        s.stale.off,
      ),
    offline: () =>
      held(
        s.offline.title,
        x(
          'This notice arrived before the connection was lost. Its deadline keeps running, and nothing can be opened or decided until the connection returns.',
          'Это уведомление пришло до потери соединения. Его срок продолжает идти, и пока соединение не вернётся, ничего нельзя открыть или решить.',
          'Šis paziņojums pienāca pirms savienojuma zuduma. Tā termiņš turpina ritēt, un, līdz savienojums atgriežas, neko nevar atvērt vai izlemt.',
        ),
        false,
        w.link('retry', s.acts.retry, 'quiet'),
        s.offline.off,
      ),
  };
  return states[state]?.();
};

const landing: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const s = shared(locale);
  const t = words(locale);
  const { d, m } = t;
  const signIn = x('Sign in', 'Войти', 'Pierakstīties');
  const link: [string, Cell] = [x('Link', 'Ссылка', 'Saite'), { text: `pactlatch.example${w.path}`, code: true }];
  const usedTitle = x('This link was already used', 'Эта ссылка уже использована', 'Šī saite jau ir izmantota');
  const notYou: [string, Cell] = [
    x('If it was not you', 'Если это были не вы', 'Ja tas nebijāt jūs'),
    x('Opening a link changes nothing. After sign-in, check the devices in your account.', 'Открытие ссылки ничего не меняет. После входа проверьте устройства в кабинете.', 'Saites atvēršana neko nemaina. Pēc pierakstīšanās pārbaudiet ierīces kabinetā.'),
  ];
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
    // The return after sign-in: the person is the one the message was sent to, so the page says what opens and then opens it.
    returned: () => ({
      title: x('Opening the page from your message', 'Открываем страницу из сообщения', 'Atver lapu no ziņas'),
      frame: { signed: true, user: PEOPLE.owner },
      lead: x(
        `You are signed in as ${PEOPLE.owner}, the person the message was sent to. The link is used now and will not open a second time.`,
        `Вы вошли как ${PEOPLE.owner}: этому человеку и было отправлено сообщение. Ссылка теперь использована и второй раз не откроется.`,
        `Pierakstīšanās veikta kā ${PEOPLE.owner}: tieši šai personai ziņa tika nosūtīta. Saite tagad ir izmantota un otrreiz neatvērsies.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            link,
            [x('It opens', 'Она открывает', 'Tā atver'), [`${d.action.awaiting_approval.text}: ${d.what}, ${d.recipient.name}`, x(`Decide by ${d.at.decideBy}`, `Решить до ${d.at.decideBy}`, `Lēmuma termiņš: ${d.at.decideBy}`)]],
            [x('Decided so far', 'Решено к этому моменту', 'Līdz šim izlemts'), x('Nothing. Signing in approves nothing.', 'Ничего. Вход ничего не одобряет.', 'Nekas. Pierakstīšanās neko neapstiprina.')],
          ],
        },
        { kind: 'busy', text: x('Opening the decision.', 'Открываем решение.', 'Atver lēmumu.'), rows: 1 },
      ],
      events: {
        opened: x('The decision opened', 'Решение открыто', 'Lēmums ir atvērts'),
        'another-person': x('Signed in as another person', 'Вход выполнен другим человеком', 'Pierakstījusies cita persona'),
      },
    }),
    expired: () => ({
      title: x('This link has expired', 'Срок ссылки истёк', 'Saites termiņš beidzās'),
      lead: x(
        'This link worked until the deadline of the decision it points to. The request is not lost: sign in to see it in your account.',
        'Эта ссылка действовала до срока решения, на которое она ведёт. Запрос не пропал: войдите, чтобы увидеть его в кабинете.',
        'Šī saite darbojās līdz termiņam lēmumam, uz kuru tā ved. Pieprasījums nav zudis: pierakstieties, lai to redzētu kabinetā.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [link, [x('Worked until', 'Действовала до', 'Darbojās līdz'), d.at.decideBy], [x('Changed by the expiry', 'Что изменило истечение', 'Ko mainīja termiņa beigas'), x('Nothing. No decision was made for you.', 'Ничего. За вас ничего не решено.', 'Neko. Jūsu vietā nekas nav izlemts.')]],
        },
      ],
      acts: { signin: signIn },
    }),
    used: () => ({
      title: usedTitle,
      lead: x(
        'A link opens its page once. Sign in to reach the same page from your account.',
        'Ссылка открывает свою страницу один раз. Войдите, чтобы попасть на ту же страницу из кабинета.',
        'Saite atver savu lapu vienreiz. Pierakstieties, lai nonāktu tajā pašā lapā no kabineta.',
      ),
      blocks: [{ kind: 'facts', rows: [link, notYou] }],
      acts: { signin: signIn },
    }),
    // Opened again: the link did its one job the first time, so the second opening is the used link and says when the first one was.
    reopen: () => ({
      title: usedTitle,
      lead: x(
        'You opened this link a second time. It opened its page once already, so nothing is opened now and nothing changed.',
        'Вы открыли эту ссылку второй раз. Свою страницу она уже открывала один раз, поэтому сейчас ничего не открывается и ничего не изменилось.',
        'Jūs atvērāt šo saiti otrreiz. Savu lapu tā jau vienreiz atvēra, tāpēc tagad nekas netiek atvērts un nekas nav mainījies.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            link,
            [x('First opened', 'Первое открытие', 'Pirmā atvēršana'), m.now],
            [x('The page it opened', 'Страница, которую она открыла', 'Lapa, ko tā atvēra'), x('In your account, after sign-in', 'В кабинете, после входа', 'Kabinetā, pēc pierakstīšanās')],
            notYou,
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
        'Pierakstīšanās veikta kā citai personai, nevis tai, kurai saite nosūtīta. Par lapu nekas netiek rādīts.',
      ),
      blocks: [{ kind: 'facts', rows: [[s.forbidden.address, { text: '/l/…', code: true }], [s.forbidden.ask, s.forbidden.who.personal]] }],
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
  // One list of the hidden fields: the choice counts and names them, and the masked file shows the same ones.
  const fields = hiddenFields(locale);
  const names = fields.join(', ');
  const verify = x('Verify in the browser', 'Проверить в браузере', 'Pārbaudīt pārlūkā');
  // The lines that check a downloaded file on the reader's own device. The name is given once, so no line is longer than a narrow screen.
  const localOf = (name: string): Block[] => [
    { kind: 'head', text: x('Check it on your own device', 'Проверьте на своём устройстве', 'Pārbaudiet savā ierīcē') },
    {
      kind: 'code',
      label: x('Commands that verify the file locally', 'Команды для локальной проверки файла', 'Komandas faila lokālai pārbaudei'),
      text: [`f=${name}`, 'sha256sum "$f"', 'pactlatch verify \\', '  --receipt "$f" \\', '  --trust trust.json', 'echo "exit code: $?"'].join('\n'),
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
  const again: Say = { text: x('Download again', 'Скачать ещё раз', 'Lejupielādēt vēlreiz'), kind: 'quiet' };
  const preparing = (rows: [string, Cell][]): AppSpec => ({
    title,
    crumb,
    lead: x('The file is being prepared. Nothing has left PactLatch yet.', 'Файл готовится. За пределы PactLatch пока ничего не передано.', 'Fails tiek gatavots. Ārpus PactLatch vēl nekas nav nodots.'),
    blocks: [
      { kind: 'facts', rows },
      { kind: 'busy', text: x('Preparing the file.', 'Готовим файл.', 'Gatavo failu.'), rows: 1 },
    ],
    events: { ready: x('The file is ready', 'Файл готов', 'Fails ir gatavs'), failed: x('No file came', 'Файл не получен', 'Fails nav saņemts') },
  });
  const states: Record<string, () => AppSpec> = {
    choose: () => ({
      title,
      crumb,
      lead: x(
        `Choose the form in which this receipt leaves PactLatch. ${t.recall}`,
        `Выберите, в каком виде эта квитанция будет передана за пределы PactLatch. ${t.recall}`,
        `Izvēlieties, kādā veidā šī kvīts tiks nodota ārpus PactLatch. ${t.recall}`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.receipt, { text: IDS.receipt, code: true }],
            [x('It records', 'Что в ней записано', 'Kas tajā ierakstīts'), `${d.what}, ${d.recipient.name}, ${d.now}`],
            t.inTest,
            [d.axes.signature, [mark(d.signature.signed), { text: IDS.key, code: true }]],
          ],
        },
      ],
      // Two files and a printed copy: each leads to what it names, and stays in place with its reason when it cannot be made now.
      acts: {
        generate: {
          text: x('Prepare the signed file', 'Подготовить с подписью', 'Sagatavot parakstīto failu'),
          kind: 'primary',
          says: x(
            'The whole receipt with its signature. Whoever has the trust file can check it without the network.',
            'Квитанция целиком с подписью. Проверить её без сети может любой, у кого есть файл доверия.',
            'Visa kvīts ar parakstu. To bez tīkla var pārbaudīt ikviens, kam ir uzticamības fails.',
          ),
        },
        'generate-masked': {
          text: x('Prepare the masked file', 'Подготовить с маской', 'Sagatavot maskēto failu'),
          kind: 'quiet',
          says: x(
            `${fields.length} fields are hidden: ${names}. The masked copy is signed apart, so it can be checked too.`,
            `Скрытые поля (${fields.length}): ${names}. Маскированная копия подписана отдельно, поэтому её тоже можно проверить.`,
            `Paslēptie lauki (${fields.length}): ${names}. Maskētā kopija ir parakstīta atsevišķi, tāpēc arī to var pārbaudīt.`,
          ),
        },
        print: {
          text: x('Open the printable view', 'Открыть вид для печати', 'Atvērt drukas skatu'),
          kind: 'quiet',
          says: x('Pages to read on paper. The file, not the paper, carries the signature that can be checked.', 'Страницы для чтения на бумаге. Подпись, которую можно проверить, несёт файл, а не бумага.', 'Lapas lasīšanai uz papīra. Pārbaudāmo parakstu nes fails, nevis papīrs.'),
        },
      },
    }),
    generating: () => preparing([[form, signedName], file]),
    'generating-masked': () => preparing([[form, maskedName], fileOf(MASKED), [x('Hidden in it', 'Скрыто в нём', 'Paslēpts tajā'), names]]),
    ready: () => ({
      title: x('The file is ready', 'Файл готов', 'Fails ir gatavs'),
      crumb,
      lead: x(
        `The download of the signed envelope was started. ${t.recall}`,
        `Скачивание подписанного конверта начато. ${t.recall}`,
        `Parakstītās aploksnes lejupielāde ir sākta. ${t.recall}`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [file, ['SHA-256', { text: 'sha256:6a27b8a526a7850a7652958d3630b3550c6928848473391db997de37e83c81fe', code: true }], [d.axes.signature, [mark(d.signature.signed), { text: IDS.key, code: true }]]],
        },
        ...localOf(FILE),
      ],
      acts: { verify, 'download-again': again },
    }),
    redacted: () => ({
      title: x('The masked file is ready', 'Маскированный файл готов', 'Maskētais fails ir gatavs'),
      crumb,
      lead: x(
        `${fields.length} fields are hidden, and each is named below. ${t.recall}`,
        `Скрыто полей: ${fields.length}; каждое названо ниже. ${t.recall}`,
        `Paslēpto lauku skaits: ${fields.length}; katrs nosaukts zemāk. ${t.recall}`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [fileOf(MASKED), ['SHA-256', { text: 'sha256:4ba9270b6aa72c38defba2e9ecb90f8d0f50d29ba5b03e321f73035dc253aa37', code: true }], [d.axes.signature, [mark(d.signature.masked), { text: IDS.key, code: true }]]],
        },
        { kind: 'head', text: x('Hidden in this copy', 'Скрыто в этой копии', 'Paslēpts šajā kopijā') },
        { kind: 'facts', rows: fields.map((name): [string, Cell] => [capital(name), hidden]) },
        {
          kind: 'text',
          text: x(
            'Kept: the operation, the recipient, the four states with their times, the issuer, the key and the signature of the masked copy.',
            'Осталось: операция, получатель, четыре состояния с их временем, эмитент, ключ и подпись маскированной копии.',
            'Palicis: operācija, saņēmējs, četri stāvokļi ar to laikiem, emitents, atslēga un maskētās kopijas paraksts.',
          ),
        },
        ...localOf(MASKED),
      ],
      acts: { verify, 'download-again': again },
    }),
    failed: () => ({
      title: x('No file came', 'Файл не получен', 'Fails nav saņemts'),
      crumb,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The export service did not answer', 'Служба экспорта не ответила', 'Eksporta dienests neatbildēja'),
          text: x(
            'It is not known whether the export service made the file. None reached this device. The receipt is not changed, and it is safe to choose again.',
            'Неизвестно, создала ли служба экспорта файл. На это устройство он не пришёл. Квитанция не изменена, выбрать заново безопасно.',
            'Nav zināms, vai eksporta dienests failu izveidoja. Šajā ierīcē tas nav nonācis. Kvīts nav mainīta, un izvēlēties vēlreiz ir droši.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [s.error.reason, s.error.timeout],
            [s.error.trace, { text: trace(w.pair), code: true }],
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
  const t = words(locale, w.pair);
  const { d } = t;
  const waits = d.action.awaiting_approval;
  const link = t.untilDeadline(d.at.decideBy);
  const air = d.recipient.name;
  const decideBy: [string, string] = [
    d.c.labels.decideBy,
    x(`${d.at.decideBy}. After that the request expires and nothing is done`, `${d.at.decideBy}. После этого запрос истекает, и ничего не делается`, `${d.at.decideBy}. Pēc tam pieprasījums beidzas, un nekas netiek darīts`),
  ];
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
          subject: `${waits.text}: ${d.what}, ${d.agreed}`,
          preheader: x(`Decide by ${d.at.decideBy}. Nothing is booked until you do.`, `Решить до ${d.at.decideBy}. До тех пор ничего не бронируется.`, `Lēmuma termiņš: ${d.at.decideBy}. Līdz tam nekas netiek rezervēts.`),
          head: x(`Atlas asks to book a flight for ${d.agreed}`, `Atlas просит забронировать рейс за ${d.agreed}`, `Atlas lūdz rezervēt lidojumu par ${d.agreed}`),
          paras: [
            x(
              `The standing grant of Atlas at ${air} has ${t.left} left, less than this price, so it asks you for a one-time permission. Nothing is booked and nothing is charged until you decide.`,
              `По поручению Atlas в ${air} осталось ${t.left}, это меньше цены рейса, поэтому он просит разовое разрешение. Пока вы не решили, ничего не бронируется и не списывается.`,
              `Atlas pilnvarojumā pie ${air} atlicis ${t.left}, tas ir mazāk par lidojuma cenu, tāpēc tas lūdz vienreizēju atļauju. Līdz jūsu lēmumam nekas netiek rezervēts un nekas netiek iekasēts.`,
            ),
            t.protectedPage,
          ],
          rows: [[d.c.labels.agent, t.atlas], [d.c.labels.recipient, t.recipient], [d.c.labels.flight, d.route], [d.c.terms.total, t.first, 'now'], [x('Offer', 'Предложение', 'Piedāvājums'), x(`Revision 1, ${d.at.offered}`, `Версия условий 1, ${d.at.offered}`, `1. noteikumu versija, ${d.at.offered}`)], decideBy, t.inTest],
          open: [t.open.decision, w.to('open')],
          why: t.why.owner,
          link,
        },
      ),
    changed: () =>
      t.letter(
        x('Terms changed', 'Условия изменились', 'Noteikumi mainījās'),
        x(
          'Sent when the terms of an offer change while it waits for a decision. It is the one email for that change and carries the deadline.',
          'Отправляется, когда условия предложения меняются, пока оно ждёт решения. Это единственное письмо об этом изменении, и срок решения указан в нём.',
          'Tiek sūtīts, kad piedāvājuma noteikumi mainās, kamēr tas gaida lēmumu. Tā ir vienīgā vēstule par šo izmaiņu, un lēmuma termiņš ir tajā.',
        ),
        {
          subject: `${waits.text}: ${x(`new total ${d.now}`, `новый итог ${d.now}`, `jauna kopsumma ${d.now}`)}`,
          preheader: x(`It was ${d.agreed}. Nothing was charged. Decide by ${d.at.decideBy}.`, `Было ${d.agreed}. Ничего не списано. Решить до ${d.at.decideBy}.`, `Bija ${d.agreed}. Nekas nav iekasēts. Lēmuma termiņš: ${d.at.decideBy}.`),
          head: x(`The total is now ${d.now}, not ${d.agreed}`, `Итог теперь ${d.now}, а не ${d.agreed}`, `Kopsumma tagad ir ${d.now}, nevis ${d.agreed}`),
          paras: [
            x(
              `${air} raised the airport fee while the offer waited for you. Nothing was booked and nothing was charged.`,
              `${air} повысила аэропортовый сбор, пока предложение ждало вас. Ничего не забронировано и ничего не списано.`,
              `${air} paaugstināja lidostas nodevu, kamēr piedāvājums gaidīja jūs. Nekas nav rezervēts, un nekas nav iekasēts.`,
            ),
            x(
              'The new total is never accepted for you. It needs your decision on a protected page after you sign in.',
              'Новый итог никогда не принимается за вас. Нужно ваше решение на защищённой странице после входа.',
              'Jaunā kopsumma nekad netiek pieņemta jūsu vietā. Vajadzīgs jūsu lēmums aizsargātā lapā pēc pierakstīšanās.',
            ),
          ],
          rows: [
            [x('Offered', 'Предложено', 'Piedāvāts'), `${d.agreed}, ${d.at.offered}`],
            [d.c.labels.now, `${d.now}, ${d.at.changed}`, 'now'],
            [d.c.labels.difference, `${d.delta}: ${d.c.terms.fee}`],
            decideBy,
            t.inTest,
          ],
          order: ['rows', 'action', 'paras'],
          open: [t.open.terms, w.to('open')],
          why: t.why.owner,
          link,
        },
      ),
    'second-approver': () =>
      t.letter(
        x('Second approval needed', 'Нужно второе одобрение', 'Vajadzīgs otrs apstiprinājums'),
        x(
          'Sent to the second person when an action needs two approvals and the first is given. It names the agent and the action.',
          'Отправляется второму лицу, когда действию нужны два одобрения и первое уже дано. В письме названы агент и действие.',
          'Tiek sūtīts otrajai personai, kad darbībai vajadzīgi divi apstiprinājumi un pirmais ir dots. Vēstulē nosaukts aģents un darbība.',
        ),
        {
          to: MARA,
          subject: `${waits.text}: ${x(`second approval, ${d.what}, ${d.now}`, `второе одобрение, ${d.what}, ${d.now}`, `otrs apstiprinājums, ${d.what}, ${d.now}`)}`,
          preheader: x(
            `${PEOPLE.owner} approved first. Nothing is sent to ${air} until you decide too.`,
            `Первое одобрение уже дано: ${PEOPLE.owner}. Пока не решите и вы, в ${air} ничего не отправляется.`,
            `Pirmo apstiprinājumu deva ${PEOPLE.owner}. Kamēr neizlemsiet arī jūs, uz ${air} nekas netiek sūtīts.`,
          ),
          head: x(`You are the second of two approvers: ${d.what}, ${d.now}`, `Нужно ваше одобрение, второе из двух: ${d.what}, ${d.now}`, `Jūs esat otrais no diviem apstiprinātājiem: ${d.what}, ${d.now}`),
          paras: [
            x(
              `${ORG.name} requires two different people to approve this booking. The agent ${agent.name} asks to book a flight at ${air}; ${PEOPLE.owner} gave the first approval, and the second is asked of you.`,
              `${ORG.name} требует, чтобы эту бронь одобрили два разных человека. Агент ${agent.name} просит забронировать рейс в ${air}; первое одобрение уже дано (${PEOPLE.owner}), второе просят у вас.`,
              `${ORG.name} prasa, lai šo rezervāciju apstiprina divi dažādi cilvēki. Aģents ${agent.name} lūdz rezervēt lidojumu pie ${air}; pirmo apstiprinājumu deva ${PEOPLE.owner}, otro lūdz jums.`,
            ),
            x(
              'Nothing is sent to the airline until both approvals are given for the same revision of the terms. Your refusal ends the request, whatever the first approval was.',
              'Авиакомпании ничего не отправляется, пока оба одобрения не даны для одной и той же версии условий. Ваш отказ завершает запрос, каким бы ни было первое одобрение.',
              'Aviokompānijai nekas netiek sūtīts, kamēr abi apstiprinājumi nav doti vienai un tai pašai noteikumu versijai. Jūsu atteikums pieprasījumu noslēdz neatkarīgi no pirmā apstiprinājuma.',
            ),
            x(
              'You approve or refuse on a protected page after you sign in.',
              'Одобрить или отказаться можно на защищённой странице после входа.',
              'Apstiprināt vai atteikties varat aizsargātā lapā pēc pierakstīšanās.',
            ),
          ],
          open: [t.open.decision, w.to('open')],
          why: t.why.member,
          link,
        },
      ),
    expiring: () =>
      t.letter(
        x('Deadline close', 'Срок близок', 'Termiņš tuvojas'),
        x(
          'Sent once, 30 minutes before the deadline of a decision that is still open.',
          'Отправляется один раз, за 30 минут до срока решения, которое ещё не принято.',
          'Tiek sūtīts vienreiz, 30 minūtes pirms termiņa lēmumam, kas vēl nav pieņemts.',
        ),
        {
          subject: `${waits.text}: ${x(`the deadline is ${d.at.decideBy}`, `срок ${d.at.decideBy}`, `termiņš ${d.at.decideBy}`)}`,
          preheader: x(
            'Without your answer the request expires. Nothing is approved for you.',
            'Без вашего ответа запрос истечёт. За вас ничего не одобряется.',
            'Bez jūsu atbildes pieprasījums beigsies. Jūsu vietā nekas netiek apstiprināts.',
          ),
          head: `${capital(d.at.left)}: ${d.what}, ${d.now}`,
          paras: [
            x(
              `The request of Atlas to book a flight at ${air} still waits for you. No timer ever approves for you: if the deadline passes, the request expires and nothing is done.`,
              `Запрос Atlas на бронирование рейса в ${air} всё ещё ждёт вас. Таймер никогда не одобряет за вас: если срок пройдёт, запрос истечёт, и ничего не будет сделано.`,
              `Atlas pieprasījums rezervēt lidojumu pie ${air} joprojām gaida jūs. Taimeris nekad neapstiprina jūsu vietā: ja termiņš paies, pieprasījums beigsies, un nekas netiks darīts.`,
            ),
          ],
          rows: [[d.c.labels.decideBy, d.at.decideBy, 'now'], [d.c.terms.total, t.total], [d.c.labels.recipient, t.recipient], t.inTest],
          order: ['rows', 'action', 'paras'],
          open: [t.open.decision, w.to('open')],
          why: t.why.owner,
          link,
        },
      ),
  };
  return states[state]?.();
};

const mailResult: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale, w.pair);
  const { d } = t;
  const air = d.recipient.name;
  const observed = money(OBSERVED, locale);
  const big = x('1,234,567.89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR');
  const unacked = x('the receipt is not acknowledged yet', 'о получении квитанции ещё не сообщено', 'par kvīts saņemšanu vēl nav ziņots');
  const receiptDelivery = x('Receipt delivery', 'Доставка квитанции', 'Kvīts piegāde');
  const charged = x('Charged', 'Списано', 'Iekasēts');
  const nothing = x('Nothing', 'Ничего', 'Nekas');
  // A fact of the result as a row: the word people read. The stable code belongs to the terminal and the file, not to an email.
  const said = (label: string, state: State, more?: string): [string, string] => [label, more ? `${state.text}: ${more}` : state.text];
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
          preheader: x(`${d.check.match.text}: the record of ${air} is what you approved.`, `${d.check.match.text}: запись ${air} совпадает с тем, что вы одобрили.`, `${d.check.match.text}: ${air} ieraksts ir tas, ko apstiprinājāt.`),
          head: `${d.action.committed.text}. ${d.check.match.text}.`,
          paras: [
            x(
              `The flight is booked at ${air}. Its own record was read back and is the same as what you approved.`,
              `Рейс забронирован в ${air}. Её собственная запись перечитана и совпадает с тем, что вы одобрили.`,
              `Lidojums ir rezervēts pie ${air}. Tās ieraksts ir nolasīts atkārtoti un sakrīt ar to, ko apstiprinājāt.`,
            ),
            x(
              'The ticket is issued. The booking reference and the receipt are on the protected page, not in this email.',
              'Билет выпущен. Номер бронирования и квитанция находятся на защищённой странице, а не в этом письме.',
              'Biļete ir izdota. Rezervācijas numurs un kvīts ir aizsargātajā lapā, nevis šajā vēstulē.',
            ),
          ],
          rows: [[charged, d.now, 'now'], t.row.ticket(d.at.issued), said(d.axes.check, d.check.match, d.at.issued), said(receiptDelivery, d.delivery.acknowledged, `${air}, ${d.at.acked}`), t.inTest],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    // The stay of the same trip: an operation of its own, so its message never speaks of the flight.
    'hotel-committed': () => {
      const sum = money(ITEMS.hotel, locale);
      const hotel = d.hotel.name;
      return t.letter(
        x('Result: the stay is verified', 'Результат: номер проверен', 'Rezultāts: numurs pārbaudīts'),
        x(
          'Sent when the record of the hotel confirms the stay and it matches what was agreed.',
          'Отправляется, когда запись отеля подтверждает бронь номера и она совпадает с согласованным.',
          'Tiek sūtīts, kad viesnīcas ieraksts apstiprina numura rezervāciju un tā sakrīt ar saskaņoto.',
        ),
        {
          subject: `${d.action.committed.text}: ${d.items.hotel}, ${sum}`,
          preheader: x(`${d.check.match.text}: the record of ${hotel} is what you approved.`, `${d.check.match.text}: запись ${hotel} совпадает с тем, что вы одобрили.`, `${d.check.match.text}: ${hotel} ieraksts ir tas, ko apstiprinājāt.`),
          head: x('The stay is booked, the facts match', 'Номер забронирован, факты совпадают', 'Numurs rezervēts, fakti sakrīt'),
          paras: [
            x(
              `${hotel} reserved 3 nights. Its own record was read back and is the same as what you approved.`,
              `${hotel} забронировал 3 ночи. Его собственная запись перечитана и совпадает с тем, что вы одобрили.`,
              `${hotel} rezervēja 3 naktis. Tās ieraksts ir nolasīts atkārtoti un sakrīt ar to, ko apstiprinājāt.`,
            ),
          ],
          rows: [
            [charged, sum, 'now'],
            said(d.axes.check, d.check.match, t.day(29, '14:09')),
            [d.c.terms.cancellation, x('Not free: you approved the changed rule', 'Не бесплатная: вы одобрили изменённое правило', 'Nav bez maksas: jūs apstiprinājāt mainīto noteikumu')],
            said(receiptDelivery, d.delivery.acknowledged, `${hotel}, ${t.day(29, '14:09')}`),
            t.inTest,
          ],
          order: ['rows', 'paras', 'action'],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      );
    },
    // The branch of a lost answer. The receipt was sent twice, the order only once, so the message keeps the two apart.
    recovered: () =>
      t.letter(
        x('Result: found after a lost answer', 'Результат: найден после потери ответа', 'Rezultāts: atrasts pēc zudušas atbildes'),
        x(
          'Sent when the answer of the service was lost and its own records then confirmed the effect.',
          'Отправляется, когда ответ сервиса потерялся, а его собственные записи затем подтвердили эффект.',
          'Tiek sūtīts, kad pakalpojuma atbilde pazuda, bet tā paša ieraksti pēc tam apstiprināja rezultātu.',
        ),
        {
          subject: x(`Booked, the lost answer was found: ${d.what}, ${d.now}`, `Забронировано, ответ найден в записях: ${d.what}, ${d.now}`, `Rezervēts, atbilde atrasta ierakstos: ${d.what}, ${d.now}`),
          preheader: x('Booked once and charged once.', 'Забронировано один раз и списано один раз.', 'Rezervēts vienreiz un iekasēts vienreiz.'),
          head: x('The flight is booked. The answer had been lost.', 'Рейс забронирован. Потерялся только ответ.', 'Lidojums ir rezervēts. Pazudusi bija tikai atbilde.'),
          paras: [
            x(
              `${air} booked the flight, but its answer never arrived. The booking was found in its own records, and it is the same as what you approved.`,
              `${air} забронировала рейс, но её ответ не дошёл. Бронь найдена в её собственных записях и совпадает с тем, что вы одобрили.`,
              `${air} rezervēja lidojumu, bet tās atbilde nepienāca. Rezervācija atrasta tās pašas ierakstos un sakrīt ar to, ko apstiprinājāt.`,
            ),
            x(
              'The order was sent once, so there is one booking and one charge. Only the receipt was sent a second time.',
              'Заказ отправлен один раз, поэтому есть одна бронь и одно списание. Второй раз отправлена только квитанция.',
              'Pasūtījums nosūtīts vienreiz, tāpēc ir viena rezervācija un viens maksājums. Otrreiz nosūtīta tikai kvīts.',
            ),
          ],
          rows: [
            [charged, x(`${d.now}, once`, `${d.now}, один раз`, `${d.now}, vienreiz`), 'now'],
            t.row.ticket(t.day(29, '14:20')),
            said(d.axes.check, d.check.match, t.day(29, '14:20')),
            [x('Receipt issued', 'Квитанция выпущена', 'Kvīts izdota'), t.day(29, '14:21')],
            said(receiptDelivery, d.delivery.acknowledged, `${air}, ${t.day(29, '14:25')}`),
            t.inTest,
          ],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    'ack-pending': () =>
      t.letter(
        x('Result: receipt not acknowledged', 'Результат: о получении квитанции не сообщено', 'Rezultāts: par kvīts saņemšanu nav ziņots'),
        x(
          'Sent when the effect is confirmed and the service has not acknowledged the receipt yet.',
          'Отправляется, когда эффект подтверждён, а сервис ещё не сообщил о получении квитанции.',
          'Tiek sūtīts, kad rezultāts ir apstiprināts, bet pakalpojums vēl nav paziņojis par kvīts saņemšanu.',
        ),
        {
          subject: `${d.action.committed.text}, ${unacked}: ${d.what}`,
          preheader: x(
            'The booking happened once. Only the delivery of the receipt is still open.',
            'Бронирование состоялось один раз. Не завершена только доставка квитанции.',
            'Rezervācija notika vienreiz. Nepabeigta ir tikai kvīts piegāde.',
          ),
          head: `${d.action.committed.text}. ${d.check.match.text}. ${capital(unacked)}.`,
          paras: [
            x(
              `The flight is booked at ${air} for ${d.now}, and its record matches what you approved.`,
              `Рейс забронирован в ${air} за ${d.now}, и её запись совпадает с тем, что вы одобрили.`,
              `Lidojums ir rezervēts pie ${air} par ${d.now}, un tās ieraksts sakrīt ar to, ko apstiprinājāt.`,
            ),
            x(
              `The receipt was sent to ${air} on ${d.at.issued}, and ${air} has not said that it received it. That changes nothing in what happened.`,
              `Квитанция отправлена в ${air} ${d.at.issued}, и ${air} пока не сообщила, что получила её. Это ничего не меняет в том, что произошло.`,
              `Kvīts nosūtīta ${air} ${d.at.issued}, un ${air} vēl nav paziņojusi, ka to saņēma. Tas nemaina to, kas notika.`,
            ),
            x(
              'The delivery is tried again by itself. A redelivery sends the same receipt and never books again.',
              'Доставка повторяется сама. Повторная доставка отправляет ту же квитанцию и никогда не бронирует заново.',
              'Piegāde tiek atkārtota pati. Atkārtota piegāde nosūta to pašu kvīti un nekad nerezervē vēlreiz.',
            ),
          ],
          rows: [[charged, d.now], t.row.ticket(d.at.issued), said(d.axes.check, d.check.match, d.at.issued), said(receiptDelivery, d.delivery.retry_wait, x(`sent to ${air}, ${d.at.issued}`, `отправлена в ${air}, ${d.at.issued}`, `nosūtīta ${air}, ${d.at.issued}`)), t.inTest],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    review: () =>
      t.letter(
        x('Result: terms changed', 'Результат: условия изменились', 'Rezultāts: noteikumi mainījās'),
        x(
          'Sent when an attempt ends because the terms changed after the person approved and before anything was sent. It is the one email for that change and carries the new deadline.',
          'Отправляется, когда попытка завершена, потому что условия изменились после одобрения и до отправки. Это единственное письмо об этом изменении, и новый срок решения указан в нём.',
          'Tiek sūtīts, kad mēģinājums beidzas, jo noteikumi mainījās pēc apstiprināšanas un pirms nosūtīšanas. Tā ir vienīgā vēstule par šo izmaiņu, un jaunais lēmuma termiņš ir tajā.',
        ),
        {
          subject: `${d.action.review.text}: ${d.what}`,
          preheader: x(`Total ${d.now} instead of ${d.agreed}. Decide by ${d.at.decideBy}.`, `Итого ${d.now} вместо ${d.agreed}. Решить до ${d.at.decideBy}.`, `Kopā ${d.now}, nevis ${d.agreed}. Lēmuma termiņš: ${d.at.decideBy}.`),
          head: d.action.review.text,
          paras: [
            x(
              `You approved ${d.agreed}. Before the booking was sent, the airport fee rose, so the attempt was closed: nothing was sent to ${air}, nothing was booked and nothing was charged.`,
              `Вы одобрили ${d.agreed}. До отправки бронирования аэропортовый сбор вырос, поэтому попытка закрыта: в ${air} ничего не отправлено, ничего не забронировано и ничего не списано.`,
              `Jūs apstiprinājāt ${d.agreed}. Pirms rezervācijas nosūtīšanas lidostas nodeva pieauga, tāpēc mēģinājums ir slēgts: uz ${air} nekas nav nosūtīts, nekas nav rezervēts un nekas nav iekasēts.`,
            ),
            x(
              `The total of ${d.now} is a new offer. It is never accepted for you: it waits for your separate decision until ${d.at.decideBy}.`,
              `Итог ${d.now} — это новое предложение. Оно никогда не принимается за вас: оно ждёт вашего отдельного решения до ${d.at.decideBy}.`,
              `Kopsumma ${d.now} ir jauns piedāvājums. Tas nekad netiek pieņemts jūsu vietā: tas gaida jūsu atsevišķu lēmumu; lēmuma termiņš: ${d.at.decideBy}.`,
            ),
          ],
          rows: [
            [d.c.labels.agreed, `${d.agreed}, ${d.at.agreed}`],
            [d.c.labels.now, `${d.now}, ${d.at.changed}`, 'now'],
            [d.c.labels.difference, `${d.delta}: ${d.c.terms.fee}`],
            [charged, nothing],
            [d.c.labels.decideBy, d.at.decideBy],
            t.inTest,
          ],
          order: ['rows', 'action', 'paras'],
          open: [t.open.terms, w.to('open')],
          why: t.why.owner,
          link: t.untilDeadline(d.at.decideBy),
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
            `You approved ${d.now}, the airline's record shows ${observed}. An incident is open.`,
            `Вы одобрили ${d.now}, в записи авиакомпании ${observed}. Открыт инцидент.`,
            `Jūs apstiprinājāt ${d.now}, aviokompānijas ierakstā ir ${observed}. Ir atvērts incidents.`,
          ),
          head: `${d.action.committed.text}. ${d.check.mismatch.text}.`,
          paras: [
            x(
              `The booking at ${air} happened, and its own record shows a charge other than the one you approved.`,
              `Бронирование в ${air} состоялось, но в её собственной записи списание не то, которое вы одобрили.`,
              `Rezervācija pie ${air} ir notikusi, bet tās ierakstā maksājums nav tas, ko apstiprinājāt.`,
            ),
            x(
              'An incident is open. You are not asked to approve the higher amount, and nothing is run again.',
              'Открыт инцидент. Вас не просят одобрить большую сумму, и ничего не выполняется повторно.',
              'Ir atvērts incidents. Jums netiek lūgts apstiprināt lielāko summu, un nekas netiek izpildīts atkārtoti.',
            ),
            x(
              'You can open a dispute from the result page. The facts of the operation are attached for you.',
              'Спор можно открыть со страницы результата. Факты операции будут приложены за вас.',
              'Strīdu var pieteikt no rezultāta lapas. Operācijas fakti tiks pievienoti jūsu vietā.',
            ),
          ],
          rows: [
            [x('You approved', 'Вы одобрили', 'Jūs apstiprinājāt'), d.now],
            [x(`Charged, by the record of ${air}`, `Списано, по записи ${air}`, `Iekasēts, pēc ${air} ieraksta`), `${observed}, ${d.at.observed}`, 'now'],
            [d.c.labels.difference, money(OBSERVED - ITEMS.flight, locale, true)],
            t.row.ticket(d.at.issued),
            t.inTest,
          ],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    indeterminate: () =>
      t.letter(
        d.action.indeterminate.text,
        x(
          'Sent when a command left for the service and no answer came back. It says what the result page says at that moment: the reserve and the term of the reconciliation.',
          'Отправляется, когда команда ушла сервису, а ответ не вернулся. В письме сказано то же, что в этот момент на странице результата: резерв и срок сверки.',
          'Tiek sūtīts, kad komanda ir nosūtīta pakalpojumam, bet atbilde nav atgriezusies. Vēstulē pateikts tas pats, kas tobrīd rezultāta lapā: rezerve un salīdzināšanas termiņš.',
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
              `The booking command was sent to ${air}, and no answer came back. Whether the flight was booked, and whether anything was charged, is not known.`,
              `Команда на бронирование отправлена в ${air}, но ответ не вернулся. Забронирован ли рейс и было ли списание, неизвестно.`,
              `Rezervācijas komanda ir nosūtīta ${air}, bet atbilde nav atgriezusies. Vai lidojums ir rezervēts un vai kaut kas ir iekasēts, nav zināms.`,
            ),
            x(
              'Do not book again and do not ask Atlas to try again: a second command could book twice.',
              'Не бронируйте заново и не просите Atlas попробовать ещё раз: вторая команда может забронировать дважды.',
              'Nerezervējiet vēlreiz un nelūdziet Atlas mēģināt vēlreiz: otra komanda varētu rezervēt divreiz.',
            ),
            x(
              'PactLatch keeps reading the record of the airline until the term below. You get one more message when the outcome is established, whichever it is.',
              'PactLatch продолжает читать запись авиакомпании до срока, указанного ниже. Когда исход будет установлен, каким бы он ни был, придёт ещё одно письмо.',
              'PactLatch turpina lasīt aviokompānijas ierakstu līdz zemāk norādītajam termiņam. Kad iznākums būs noskaidrots, lai kāds tas būtu, pienāks vēl viena vēstule.',
            ),
          ],
          rows: [
            said(d.axes.action, d.action.indeterminate),
            said(d.axes.check, d.check.unknown),
            [t.sent, d.at.sent],
            [x('Answer', 'Ответ', 'Atbilde'), x('None received', 'Не получен', 'Nav saņemta')],
            [x('Reserve', 'Резерв', 'Rezerve'), x(`${d.now} stays reserved until the outcome is established`, `${d.now} остаются в резерве, пока исход не установлен`, `${d.now} paliek rezervē, līdz iznākums ir noskaidrots`)],
            [x('Reconciliation until', 'Сверка до', 'Salīdzināšana līdz'), t.day(29, '14:42')],
            t.inTest,
          ],
          open: [x('Read the status', 'Прочитать статус', 'Nolasīt statusu'), w.to('open')],
          why: t.why.owner,
        },
      ),
    // Accepted at 14:12 and not read back: the moment between sending and the first reading of the record.
    'pending-verification': () => {
      const head = x('Accepted, not verified yet', 'Принято, ещё не проверено', 'Pieņemts, vēl nav pārbaudīts');
      return t.letter(
        head,
        x(
          'Sent when the service accepted the request and its own record has not been read back yet.',
          'Отправляется, когда сервис принял запрос, а его собственная запись ещё не перечитана.',
          'Tiek sūtīts, kad pakalpojums pieņēma pieprasījumu, bet tā ieraksts vēl nav nolasīts.',
        ),
        {
          subject: `${head}: ${d.what}`,
          preheader: x('This is not a result yet. Nothing has to be repeated.', 'Это ещё не результат. Ничего повторять не нужно.', 'Tas vēl nav rezultāts. Nekas nav jāatkārto.'),
          head,
          paras: [
            x(
              `${air} accepted the booking request. Its own record has not been read back yet, so this is not a result.`,
              `${air} приняла запрос на бронирование. Её собственная запись ещё не перечитана, поэтому это не результат.`,
              `${air} pieņēma rezervācijas pieprasījumu. Tās ieraksts vēl nav nolasīts, tāpēc tas nav rezultāts.`,
            ),
            x(
              'Do not book again. You get one more message when the record is read, whatever it shows.',
              'Не бронируйте заново. Когда запись будет прочитана, что бы в ней ни было, придёт ещё одно письмо.',
              'Nerezervējiet vēlreiz. Kad ieraksts būs nolasīts, lai ko tas rādītu, pienāks vēl viena vēstule.',
            ),
          ],
          rows: [
            [x('Accepted', 'Принято', 'Pieņemts'), d.at.sent],
            said(d.axes.check, d.check.pending),
            [charged, x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms')],
            [x('Reconciliation until', 'Сверка до', 'Salīdzināšana līdz'), t.day(29, '14:42')],
            t.inTest,
          ],
          open: [x('Read the status', 'Прочитать статус', 'Nolasīt statusu'), w.to('open')],
          why: t.why.owner,
        },
      );
    },
    // The booking and the charge are read, the ticket is not: the message knows the charge and never says the ticket is there.
    'ticket-pending': () => {
      const head = x('Paid, the ticket is not confirmed', 'Оплачено, билет не подтверждён', 'Samaksāts, biļete nav apstiprināta');
      return t.letter(
        head,
        x(
          'Sent when the booking and the charge are confirmed and the ticketing system has not answered.',
          'Отправляется, когда бронь и списание подтверждены, а система выпуска билетов не ответила.',
          'Tiek sūtīts, kad rezervācija un maksājums ir apstiprināti, bet biļešu sistēma nav atbildējusi.',
        ),
        {
          subject: `${head}: ${d.what}, ${d.now}`,
          preheader: x('The seat is held and the charge is confirmed. Do not buy another ticket.', 'Место удержано, списание подтверждено. Не покупайте второй билет.', 'Vieta ir rezervēta, maksājums apstiprināts. Nepērciet otru biļeti.'),
          head,
          paras: [
            x(
              `${air} holds your seat and charged ${d.now} once. Its ticketing system did not answer, so whether the ticket is issued is not known.`,
              `${air} удерживает ваше место и один раз списала ${d.now}. Её система выпуска билетов не ответила, поэтому выпущен ли билет, неизвестно.`,
              `${air} tur jūsu vietu un vienreiz iekasēja ${d.now}. Tās biļešu sistēma neatbildēja, tāpēc nav zināms, vai biļete ir izdota.`,
            ),
            x(
              'Do not book again and do not ask Atlas to try again. You get one more message when the ticket is known, and the receipt is issued after it.',
              'Не бронируйте заново и не просите Atlas попробовать ещё раз. Когда о билете станет известно, придёт ещё одно письмо; квитанция выпускается после этого.',
              'Nerezervējiet vēlreiz un nelūdziet Atlas mēģināt vēlreiz. Kad par biļeti būs zināms, pienāks vēl viena vēstule; kvīts tiek izdota pēc tam.',
            ),
          ],
          rows: [
            said(d.stages.booking, d.stages.held, d.at.observed),
            [charged, `${d.now}, ${d.at.observed}`, 'now'],
            said(d.stages.ticket, d.stages.ticket_unknown),
            [x('Ticketing asked', 'Запрос о билете', 'Biļete vaicāta'), d.at.issued],
            [t.receipt, x('Not issued yet', 'Ещё не выпущена', 'Vēl nav izdota')],
            t.inTest,
          ],
          order: ['rows', 'paras', 'action'],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      );
    },
    denied: () =>
      t.letter(
        x('Result: refusal recorded', 'Результат: отказ записан', 'Rezultāts: atteikums ierakstīts'),
        x('Sent when the person refuses. A refusal has a receipt of its own.', 'Отправляется, когда человек отказался. У отказа есть своя квитанция.', 'Tiek sūtīts, kad cilvēks atsakās. Atteikumam ir sava kvīts.'),
        {
          subject: `${d.action.denied.text}: ${d.what}, ${d.now}`,
          preheader: x(
            'No order was sent and nothing was charged.',
            'Заказ не отправлен, и ничего не списано.',
            'Pasūtījums nav nosūtīts, un nekas nav iekasēts.',
          ),
          head: x('You refused. Nothing was booked.', 'Вы отказались. Ничего не забронировано.', 'Jūs atteicāties. Nekas nav rezervēts.'),
          paras: [
            x(
              `You refused the flight booking at ${air}. A refusal is recorded in a receipt of its own, which proves the decision.`,
              `Вы отказались от бронирования рейса в ${air}. Отказ записан в отдельной квитанции, которая подтверждает это решение.`,
              `Jūs atteicāties no lidojuma rezervācijas pie ${air}. Atteikums ir ierakstīts atsevišķā kvītī, kas apliecina šo lēmumu.`,
            ),
          ],
          rows: [
            said(d.axes.action, d.action.denied, d.at.decided),
            [x(`Sent to ${air}`, `Отправлено в ${air}`, `Nosūtīts uz ${air}`), x('No command. Only the refusal receipt.', 'Команд не было. Только квитанция отказа.', 'Neviena komanda. Tikai atteikuma kvīts.')],
            [charged, nothing],
            [x('Refusal receipt', 'Квитанция отказа', 'Atteikuma kvīts'), IDS.receipts.refusal],
            t.inTest,
          ],
          open: [x('Open the receipt', 'Открыть квитанцию', 'Atvērt kvīti'), w.to('open')],
          why: t.why.owner,
        },
      ),
    'sold-out': () =>
      t.letter(
        x('Result: no seat was left', 'Результат: мест не осталось', 'Rezultāts: vietu vairs nebija'),
        x(
          'Sent when the service confirms a stock of zero after the person approved. It is a known zero, not a missing answer.',
          'Отправляется, когда после одобрения сервис подтверждает нулевой остаток. Это известный ноль, а не отсутствие ответа.',
          'Tiek sūtīts, kad pēc apstiprināšanas pakalpojums apstiprina nulles atlikumu. Tā ir zināma nulle, nevis atbildes trūkums.',
        ),
        {
          subject: `${d.action.sold_out.text}: ${d.what}`,
          preheader: x('Nothing was booked and nothing was charged.', 'Ничего не забронировано и не списано.', 'Nekas nav rezervēts un nekas nav iekasēts.'),
          head: x('The last seat went to another request', 'Последнее место досталось другому запросу', 'Pēdējo vietu ieguva cits pieprasījums'),
          paras: [
            x(
              `${air} confirmed that no seat is left on the flight you approved for ${d.agreed}. Nothing was booked and nothing was charged.`,
              `${air} подтвердила, что на рейс, который вы одобрили за ${d.agreed}, мест не осталось. Ничего не забронировано и не списано.`,
              `${air} apstiprināja, ka lidojumā, ko apstiprinājāt par ${d.agreed}, vietu vairs nav. Nekas nav rezervēts un nekas nav iekasēts.`,
            ),
            x(
              'Your approval was for this flight only. Another flight is a new request, and you decide on it separately.',
              'Ваше одобрение касалось только этого рейса. Другой рейс — это новый запрос, и решение по нему отдельное.',
              'Jūsu apstiprinājums attiecās tikai uz šo lidojumu. Cits lidojums ir jauns pieprasījums, un par to lemjat atsevišķi.',
            ),
          ],
          rows: [
            [x('Seats left', 'Осталось мест', 'Atlikušās vietas'), `0, ${t.day(29, '13:25')}`, 'now'],
            [t.operation, IDS.lostSeat],
            [charged, nothing],
            said(receiptDelivery, d.delivery.acknowledged, `${air}, ${t.day(29, '13:26')}`),
            t.inTest,
          ],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
    partial: () =>
      t.letter(
        x('Result of a group', 'Результат группы', 'Grupas rezultāts'),
        x(
          'Sent when every item of a group that may end partly has a result of its own. Each item is named with its amount, its result and its limit.',
          'Отправляется, когда у каждой позиции группы, которой разрешён частичный итог, есть свой результат. Каждая позиция названа с суммой, результатом и лимитом.',
          'Tiek sūtīts, kad katrai grupas pozīcijai, kurai atļauts daļējs iznākums, ir savs rezultāts. Katra pozīcija nosaukta ar summu, rezultātu un limitu.',
        ),
        {
          subject: `${d.group.partial.text}: ${x('2 of 3 items of the trip', '2 из 3 позиций поездки', '2 no 3 ceļojuma pozīcijām')}`,
          preheader: x(
            'The hotel and the guidebook are done. The flight waits for your decision.',
            'Отель и путеводитель выполнены. Рейс ждёт вашего решения.',
            'Viesnīca un ceļvedis ir izpildīti. Lidojums gaida jūsu lēmumu.',
          ),
          head: x('2 of 3 items are done. The flight waits for you.', '2 из 3 позиций выполнены. Рейс ждёт вас.', '2 no 3 pozīcijām ir izpildītas. Lidojums gaida jūs.'),
          paras: [
            x(
              `You allowed this group to end partly, so each item ran on its own. ${air} raised the fee of the flight before anything was sent: the flight was not booked and nothing was charged for it.`,
              `Вы разрешили этой группе завершиться частично, поэтому каждая позиция выполнялась отдельно. ${air} повысила сбор за рейс до отправки: рейс не забронирован, и за него ничего не списано.`,
              `Jūs atļāvāt šai grupai beigties daļēji, tāpēc katra pozīcija tika izpildīta atsevišķi. ${air} paaugstināja lidojuma nodevu, pirms kaut kas tika nosūtīts: lidojums nav rezervēts, un par to nekas nav iekasēts.`,
            ),
            x(
              'The hotel and the guidebook stand as done, and PactLatch does not undo them. Each can be canceled only under the terms of its own service, which the page of the group shows. The group is never run again as a whole.',
              'Отель и путеводитель остаются выполненными, и PactLatch их не отменяет. Каждую позицию можно отменить только на условиях её сервиса: они показаны на странице группы. Группа никогда не выполняется заново целиком.',
              'Viesnīca un ceļvedis paliek izpildīti, un PactLatch tos neatceļ. Katru var atcelt tikai saskaņā ar sava pakalpojuma noteikumiem, kas redzami grupas lapā. Grupa nekad netiek izpildīta vēlreiz visa.',
            ),
          ],
          rows: [
            [
              d.items.flight,
              x(
                `Now ${money(ITEMS.flight, locale)}, agreed ${d.agreed}: ${d.action.review.text}. The grant there has ${t.left} left, so it was not used`,
                `Теперь ${money(ITEMS.flight, locale)}, согласовано ${d.agreed}: ${d.action.review.text}. По поручению там осталось ${t.left}, поэтому оно не использовано`,
                `Tagad ${money(ITEMS.flight, locale)}, saskaņots ${d.agreed}: ${d.action.review.text}. Pilnvarojumā tur atlicis ${t.left}, tāpēc tas nav izmantots`,
              ),
              'now',
            ],
            [d.c.labels.decideBy, d.at.decideBy],
            [
              d.items.hotel,
              x(
                `${money(ITEMS.hotel, locale)}: ${d.action.committed.text}. Limit: up to ${money(HOTEL_LIMIT, locale)}`,
                `${money(ITEMS.hotel, locale)}: ${d.action.committed.text}. Лимит: до ${money(HOTEL_LIMIT, locale)}`,
                `${money(ITEMS.hotel, locale)}: ${d.action.committed.text}. Limits: līdz ${money(HOTEL_LIMIT, locale)}`,
              ),
            ],
            [d.items.book, `${money(ITEMS.book, locale)}: ${d.action.committed.text}`],
            [x('Charged in all', 'Списано всего', 'Iekasēts kopā'), x(`${money(ITEMS.hotel + ITEMS.book, locale)} for two items, nothing for the flight`, `${money(ITEMS.hotel + ITEMS.book, locale)} за две позиции, за рейс ничего`, `${money(ITEMS.hotel + ITEMS.book, locale)} par divām pozīcijām, par lidojumu nekas`)],
            t.inTest,
          ],
          order: ['rows', 'action', 'paras'],
          open: [x('Open the group', 'Открыть группу', 'Atvērt grupu'), w.to('open')],
          why: t.why.owner,
          link: t.untilDeadline(d.at.decideBy),
        },
      ),
    extremes: () =>
      t.letter(
        x('Result: long values', 'Результат: длинные значения', 'Rezultāts: garas vērtības'),
        x(
          'A specimen: an identifier of 128 characters, the longest allowed, a seven-figure amount with cents and one moment in two zones. None of them is cut.',
          'Образец: идентификатор из 128 символов, самый длинный из допустимых, семизначная сумма с центами и один момент в двух поясах. Ничего не обрезано.',
          'Paraugs: 128 rakstzīmju identifikators, garākais atļautais, septiņciparu summa ar centiem un viens brīdis divās joslās. Nekas nav apgriezts.',
        ),
        {
          subject: `${d.action.committed.text}: ${big}`,
          preheader: `${d.check.match.text}. ${x('Card and document numbers are not in this email.', 'Номеров карт и документов в этом письме нет.', 'Karšu un dokumentu numuru šajā vēstulē nav.')}`,
          head: `${d.action.committed.text}. ${d.check.match.text}.`,
          paras: [
            x(
              `The operation at ${air} is confirmed by its own record, and the record matches what was agreed.`,
              `Операция в ${air} подтверждена её собственной записью, и запись совпадает с согласованным.`,
              `Operāciju pie ${air} apstiprina tās ieraksts, un ieraksts sakrīt ar saskaņoto.`,
            ),
            x(
              'This email carries no card number, no document number and no address. They are shown only on the protected page.',
              'В этом письме нет ни номера карты, ни номера документа, ни адреса. Они показаны только на защищённой странице.',
              'Šajā vēstulē nav ne kartes numura, ne dokumenta numura, ne adreses. Tie redzami tikai aizsargātajā lapā.',
            ),
          ],
          rows: [[t.operation, LONG_ID], [charged, big], [t.observed, `${d.at.observed} (${d.at.utc})`], t.row.ticket(d.at.issued), t.inTest],
          open: [t.open.result, w.to('open')],
          why: t.why.owner,
        },
      ),
  };
  return states[state]?.();
};

const mailGrant: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale, w.pair);
  const { d } = t;
  const access = shell(locale).items.access;
  const flights = x(`Flights, ${t.grantFor}`, `Перелёты, ${t.grantFor}`, `Lidojumi, ${t.grantFor}`);
  const limit = x('Limit', 'Лимит', 'Limits');
  const used = money(GRANT_USED, locale);
  const left = money(airline.limit - GRANT_USED, locale);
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
            `Grant in force: Atlas at ${d.recipient.name}, ${t.limit} for flights`,
            `Поручение действует: Atlas в ${d.recipient.name}, ${t.limit} на перелёты`,
            `Pilnvarojums spēkā: Atlas pie ${d.recipient.name}, ${t.limit} lidojumiem`,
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
              'A standing grant is not a one-time permission: it stays until it expires or you revoke it. A booking above what is left, or one whose price changed, comes to you as a separate decision.',
              'Поручение — не разовое разрешение: оно действует, пока не истечёт или пока вы его не отзовёте. Бронирование дороже остатка или с изменившейся ценой придёт к вам отдельным решением.',
              'Pilnvarojums nav vienreizēja atļauja: tas ir spēkā, līdz beidzas vai līdz to atsaucat. Rezervācija virs atlikuma vai ar mainītu cenu nonāks pie jums kā atsevišķs lēmums.',
            ),
          ],
          rows: [
            [d.c.labels.agent, t.atlas],
            [t.service, t.recipient],
            [limit, flights],
            [t.until, x('28 Feb 2027', '28 февраля 2027', '2027. gada 28. februārim')],
            [x('Where to revoke', 'Где отозвать', 'Kur atsaukt'), x(`Your account, section ${access}`, `Кабинет, раздел «${access}»`, `Kabinets, sadaļa «${access}»`)],
          ],
          order: ['rows', 'paras', 'action'],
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
              `You revoked the grant of Atlas at ${d.recipient.name}. PactLatch accepts no new action under it from 14:13 EET. The grant was kept at PactLatch, not at the airline, so ${d.recipient.name} has nothing to confirm.`,
              `Вы отозвали поручение Atlas в ${d.recipient.name}. С 14:13 EET PactLatch не принимает по нему новых действий. Поручение хранилось в PactLatch, а не у авиакомпании, поэтому ${d.recipient.name} подтверждать нечего.`,
              `Jūs atsaucāt Atlas pilnvarojumu pie ${d.recipient.name}. Kopš 14:13 EET PactLatch ar to nepieņem jaunas darbības. Pilnvarojums glabājās PactLatch, nevis aviokompānijā, tāpēc ${d.recipient.name} nav ko apstiprināt.`,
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
            [x('Grant', 'Поручение', 'Pilnvarojums'), `${d.action.revoked.text}, ${t.day(29, '14:13')}`],
            ['PactLatch', x('Refuses new actions under this grant since 14:13 EET', 'Отклоняет новые действия по этому поручению с 14:13 EET', 'Noraida jaunas darbības ar šo pilnvarojumu kopš 14:13 EET')],
            [d.recipient.name, x('Nothing to confirm', 'Подтверждать нечего', 'Nav ko apstiprināt')],
            [
              x('Stopped before sending', 'Остановлено до отправки', 'Apturēts pirms nosūtīšanas'),
              x(`Flight Riga to Tallinn, ${money(11800, locale)}: nothing sent or spent`, `Рейс Рига — Таллин, ${money(11800, locale)}: ничего не отправлено и не потрачено`, `Lidojums Rīga–Tallina, ${money(11800, locale)}: nekas nav nosūtīts un iztērēts`),
            ],
            [x('Already sent', 'Уже отправлено', 'Jau nosūtīts'), `${d.items.flight}, ${d.now}, ${d.at.sent}`],
            [x('Outcome of that booking', 'Исход этой брони', 'Šīs rezervācijas iznākums'), d.action.indeterminate.text],
          ],
          open: [t.open.revocation, w.to('open')],
          why: t.why.owner,
        },
      ),
    'budget-low': () =>
      t.letter(
        x('Budget nearly used', 'Бюджет почти исчерпан', 'Budžets gandrīz iztērēts'),
        x('Sent once, when little is left of what a grant allows.', 'Отправляется один раз, когда от разрешённого поручением осталось мало.', 'Tiek sūtīts vienreiz, kad no pilnvarojumā atļautā atlicis maz.'),
        {
          subject: x(
            `Both bookings used: ${left} left at ${d.recipient.name}`,
            `Обе брони использованы: в ${d.recipient.name} осталось ${left}`,
            `Abas rezervācijas izmantotas: pie ${d.recipient.name} atlicis ${left}`,
          ),
          preheader: x(`Atlas used ${used} of ${t.limit}. Every next booking comes to you.`, `Atlas израсходовал ${used} из ${t.limit}. Каждая следующая бронь придёт к вам.`, `Atlas iztērēja ${used} no ${t.limit}. Katra nākamā rezervācija nonāks pie jums.`),
          head: x(`${left} left of the budget`, `От бюджета осталось ${left}`, `No budžeta atlicis ${left}`),
          paras: [
            x(
              'Both bookings this grant allows are used. Every next booking comes to you as a separate decision, whatever it costs.',
              'Обе брони, которые разрешает это поручение, использованы. Каждая следующая бронь придёт к вам отдельным решением, сколько бы она ни стоила.',
              'Abas rezervācijas, ko atļauj šis pilnvarojums, ir izmantotas. Katra nākamā rezervācija nonāks pie jums kā atsevišķs lēmums, lai cik tā maksātu.',
            ),
            x(
              'The grant is never widened by itself. You change it in your account, or leave it as it is.',
              'Поручение само никогда не расширяется. Вы меняете его в кабинете либо оставляете как есть.',
              'Pilnvarojums pats nekad nepaplašinās. Jūs to maināt kabinetā vai atstājat, kā ir.',
            ),
          ],
          rows: [[t.service, t.recipient], [x('Budget', 'Бюджет', 'Budžets'), t.limit], [x('Bookings', 'Брони', 'Rezervācijas'), x('2 of 2 used', 'Использовано 2 из 2', 'Izmantotas 2 no 2')], [x('Used', 'Израсходовано', 'Iztērēts'), used], [x('Left', 'Осталось', 'Atlicis'), left]],
          order: ['rows', 'paras', 'action'],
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
          rows: [[d.c.labels.agent, t.atlas], [t.service, t.recipient], [limit, flights], [x('Expired', 'Истекло', 'Beidzās'), x('28 Feb 2027', '28 февраля 2027', '2027. gada 28. februārī')]],
          order: ['rows', 'paras', 'action'],
          open: [t.open.grant, w.to('open')],
          why: t.why.owner,
        },
      ),
  };
  return states[state]?.();
};

const mailAccess: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale, w.pair);
  const { m } = t;
  const developer = x('Developer', 'Разработчик', 'Izstrādātājs');
  const approver = x('Approver', 'Согласующий', 'Saskaņotājs');
  const states: Record<string, () => AppSpec> = {
    invite: () =>
      t.letter(
        x('Invitation', 'Приглашение', 'Uzaicinājums'),
        x(
          'Sent when an owner or an administrator invites a person to an organization.',
          'Отправляется, когда владелец или администратор приглашает человека в организацию.',
          'Tiek sūtīts, kad īpašnieks vai administrators uzaicina cilvēku organizācijā.',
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
              `${PEOPLE.admin}, the owner of ${ORG.name}, invites you to join as a developer in the test environment.`,
              `${PEOPLE.admin}, владелец ${ORG.name}, приглашает вас присоединиться как разработчик в тестовой среде.`,
              `${PEOPLE.admin}, ${ORG.name} īpašnieks, aicina jūs pievienoties kā izstrādātājam testa vidē.`,
            ),
            x(
              'The link opens the invitation. You accept there after you sign in and can refuse without signing in. Opening the link joins nothing.',
              'Ссылка открывает приглашение. Принять его можно там после входа, отказаться — и без входа. Открытие ссылки ни к чему вас не присоединяет.',
              'Saite atver uzaicinājumu. Pieņemt to varat tur pēc pierakstīšanās, atteikties — arī bez tās. Saites atvēršana jūs nekam nepievieno.',
            ),
          ],
          rows: [[t.org, ORG.name], [x('Role', 'Роль', 'Loma'), developer], [t.env, t.test], [x('Invited by', 'Кто пригласил', 'Uzaicināja'), PEOPLE.admin], [t.until, m.until]],
          open: [x('Open the invitation', 'Открыть приглашение', 'Atvērt uzaicinājumu'), w.to('open'), 'https://pactlatch.example/invite/inv_4t8w'],
          fixed: true,
          why: x(
            `You get this message because ${PEOPLE.admin} entered this address in an invitation.`,
            `Вы получили это письмо, потому что этот адрес указан в приглашении от ${PEOPLE.admin}.`,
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
          subject: x(`Your role at ${ORG.name} changed: approver`, `Ваша роль в ${ORG.name} изменена: согласующий`, `Jūsu loma ${ORG.name} ir mainīta: saskaņotājs`),
          preheader: x(
            'One right was added and one was taken away. Both are named.',
            'Одно право добавлено, одно снято. Оба названы.',
            'Viena tiesība pievienota, viena noņemta. Abas ir nosauktas.',
          ),
          head: x('Your role is now approver', 'Теперь ваша роль — согласующий', 'Tagad jūsu loma ir saskaņotājs'),
          paras: [
            x(
              `${PEOPLE.admin} changed your role at ${ORG.name} from developer to approver, in the test environment.`,
              `Ваша роль в ${ORG.name} изменена с разработчика на согласующего, в тестовой среде. Изменение внесено от имени ${PEOPLE.admin}.`,
              `${PEOPLE.admin} mainīja jūsu lomu ${ORG.name} no izstrādātāja uz saskaņotāju, testa vidē.`,
            ),
            x(
              'The change is in force now. Your own agents and your personal account are not affected.',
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
          order: ['rows', 'paras', 'action'],
          open: [x('Open your role', 'Открыть вашу роль', 'Atvērt jūsu lomu'), w.to('open')],
          why: t.why.member,
        },
      ),
    recovery: () =>
      t.letter(
        x('Recovery link', 'Ссылка для восстановления', 'Atjaunošanas saite'),
        x(
          'Sent when somebody asks to recover access for this address.',
          'Отправляется, когда кто-то запросил восстановление доступа для этого адреса.',
          'Tiek sūtīts, kad kāds lūdz atjaunot piekļuvi šai adresei.',
        ),
        {
          subject: x('Recovery link for your PactLatch account', 'Ссылка для восстановления доступа к кабинету PactLatch', 'Saite piekļuves atjaunošanai PactLatch kabinetam'),
          preheader: x(
            'It works once, for 30 minutes. If you did not ask for it, do nothing.',
            'Она действует один раз, 30 минут. Если вы её не запрашивали, ничего не делайте.',
            'Tā darbojas vienreiz, 30 minūtes. Ja to nelūdzāt, nedariet neko.',
          ),
          head: x('Recover access to your account', 'Восстановление доступа к кабинету', 'Piekļuves atjaunošana kabinetam'),
          paras: [
            x(
              'Somebody asked to recover access for this address. If it was you, open the link: the page asks you to confirm the request on that device, and sign-in is restored only after you confirm there.',
              'Кто-то запросил восстановление доступа для этого адреса. Если это были вы, откройте ссылку: страница попросит подтвердить запрос на этом устройстве, и вход восстанавливается только после подтверждения там.',
              'Kāds lūdza atjaunot piekļuvi šai adresei. Ja tas bijāt jūs, atveriet saiti: lapa lūgs apstiprināt pieprasījumu šajā ierīcē, un pierakstīšanās tiek atjaunota tikai pēc apstiprināšanas tur.',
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
          fixed: true,
          why: x(
            'You get this message because this address was entered on the recovery page.',
            'Вы получили это письмо, потому что этот адрес ввели на странице восстановления.',
            'Jūs saņēmāt šo vēstuli, jo šī adrese tika ievadīta atjaunošanas lapā.',
          ),
          link: x(
            'The link only opens the recovery page: by itself it gives no access. It approves nothing and changes no grant.',
            'Ссылка только открывает страницу восстановления: сама она доступа не даёт. Она ничего не одобряет и не меняет поручений.',
            'Saite tikai atver atjaunošanas lapu: pati tā piekļuvi nedod. Tā neko neapstiprina un nemaina pilnvarojumus.',
          ),
        },
      ),
    'new-device': () =>
      t.letter(
        x('New device signed in', 'Вход с нового устройства', 'Pierakstīšanās no jaunas ierīces'),
        x(
          'Sent when a device that was not seen before signs in to the account.',
          'Отправляется, когда в кабинет входит устройство, которого раньше не было.',
          'Tiek sūtīts, kad kabinetā pierakstās ierīce, kas iepriekš nav redzēta.',
        ),
        {
          subject: x('New sign-in to your account: Phone, Riga', 'Новый вход в ваш кабинет: Телефон, Рига', 'Jauna pierakstīšanās jūsu kabinetā: Tālrunis, Rīga'),
          preheader: x(
            'If it was you, nothing is needed. If not, end the session in your account.',
            'Если это были вы, ничего делать не нужно. Если нет, завершите сеанс в кабинете.',
            'Ja tas bijāt jūs, nekas nav jādara. Ja ne, beidziet sesiju kabinetā.',
          ),
          head: x('A new device signed in', 'Выполнен вход с нового устройства', 'Pierakstījās jauna ierīce'),
          paras: [
            x(
              'A device that had not been used before signed in to your account through your identity provider.',
              'В ваш кабинет через вашего поставщика идентификации вошло устройство, которое раньше не использовалось.',
              'Jūsu kabinetā caur jūsu identitātes nodrošinātāju pierakstījās ierīce, kas iepriekš nav lietota.',
            ),
            x(
              'If it was you, nothing is needed. If it was not, end that session in your account: your agents and grants are not changed by ending it.',
              'Если это были вы, ничего делать не нужно. Если нет, завершите этот сеанс в кабинете: агенты и поручения при этом не меняются.',
              'Ja tas bijāt jūs, nekas nav jādara. Ja ne, beidziet šo sesiju kabinetā: aģenti un pilnvarojumi no tā nemainās.',
            ),
          ],
          rows: [[x('Device', 'Устройство', 'Ierīce'), x('Phone, Riga', 'Телефон, Рига', 'Tālrunis, Rīga')], [x('Signed in', 'Вход', 'Pierakstīšanās'), m.yesterday], [x('Session', 'Сеанс', 'Sesija'), x('Open', 'Открыт', 'Atvērta')]],
          order: ['rows', 'paras', 'action'],
          open: [x('Review the devices', 'Проверить устройства', 'Pārbaudīt ierīces'), w.to('open')],
          fixed: true,
          why: t.why.security,
        },
      ),
  };
  return states[state]?.();
};

const mailAdmin: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale, w.pair);
  const { m } = t;
  const to = IDRIS;
  const why = t.why.admin;
  // The access of D06-SUPPORT-ACCESS: 24 hours, given by the administrator.
  const until = t.day(30, '13:00');
  const grantedBy: [string, string] = [x('Granted by', 'Кто выдал', 'Piešķīra'), PEOPLE.curator];
  const from: [string, string] = [x('From', 'С', 'No'), t.day(29, '13:00')];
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
              `${PEOPLE.curator} created a credential for the test environment of ${ORG.name}.`,
              `Для тестовой среды ${ORG.name} созданы учётные данные. Кто создал: ${PEOPLE.curator}.`,
              `${PEOPLE.curator} izveidoja akreditācijas datus ${ORG.name} testa videi.`,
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
            [x('Credential', 'Учётные данные', 'Akreditācijas dati'), OPS_IDS.credential],
            [x('Name', 'Название', 'Nosaukums'), 'forum-connector'],
            [t.env, t.test],
            [x('Created by', 'Кто создал', 'Izveidoja'), PEOPLE.curator],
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
            [x('Previous key', 'Прежний ключ', 'Iepriekšējā atslēga'), 'kid_2026_08'],
            [x('Rotated by', 'Кто заменил', 'Nomainīja'), PEOPLE.curator],
            [x('Rotated', 'Заменён', 'Nomainīta'), x('15 Nov 2026', '15 ноября 2026', '2026. gada 15. novembrī')],
          ],
          order: ['rows', 'paras', 'action'],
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
          to: MARA,
          subject: x(`Live environment enabled at ${ORG.name}`, `В ${ORG.name} включена рабочая среда`, `${ORG.name} ieslēgta darba vide`),
          preheader: x(
            `Enabled by ${PEOPLE.admin}. Nothing was copied from the test environment.`,
            `Кто включил: ${PEOPLE.admin}. Из тестовой среды ничего не скопировано.`,
            `Ieslēdza ${PEOPLE.admin}. No testa vides nekas nav kopēts.`,
          ),
          head: x('The live environment is enabled', 'Рабочая среда включена', 'Darba vide ir ieslēgta'),
          paras: [
            x(
              `${PEOPLE.admin} enabled the live environment of ${ORG.name}. From now on operations there have real effects.`,
              `Рабочая среда ${ORG.name} включена; кто включил: ${PEOPLE.admin}. С этого момента операции в ней имеют настоящие последствия.`,
              `${PEOPLE.admin} ieslēdza ${ORG.name} darba vidi. Turpmāk operācijām tajā ir īstas sekas.`,
            ),
            x(
              'Nothing moved from the test environment: no secret, no decision and no grant. Each is made anew in the live environment.',
              'Из тестовой среды ничего не перенесено: ни секреты, ни решения, ни поручения. Всё это создаётся в рабочей среде заново.',
              'No testa vides nekas nav pārcelts: ne noslēpumi, ne lēmumi, ne pilnvarojumi. Darba vidē tie tiek veidoti no jauna.',
            ),
          ],
          rows: [[t.org, ORG.name], [t.env, x('Live', 'Рабочая', 'Darba')], [x('Enabled by', 'Кто включил', 'Ieslēdza'), PEOPLE.admin], [x('Enabled', 'Включена', 'Ieslēgta'), m.now]],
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
              `${PEOPLE.curator} gave PactLatch support access to ${ORG.name}. Support has no access without such a grant.`,
              `Поддержке PactLatch выдан доступ к ${ORG.name}; кто выдал: ${PEOPLE.curator}. Без такой выдачи у поддержки доступа нет.`,
              `${PEOPLE.curator} piešķīra PactLatch atbalstam piekļuvi ${ORG.name}. Bez šādas piešķiršanas atbalstam piekļuves nav.`,
            ),
            x(
              'Support can read what is named below. It cannot approve, change a policy or see a secret, and everything it opens is written to the audit log.',
              'Поддержка может читать названное ниже. Она не может одобрять, менять политику или видеть секреты, а всё, что она открывает, записывается в журнал аудита.',
              'Atbalsts var lasīt zemāk nosaukto. Tas nevar apstiprināt, mainīt politiku vai redzēt noslēpumus, un viss, ko tas atver, tiek ierakstīts audita žurnālā.',
            ),
          ],
          rows: [
            grantedBy,
            [x('May read', 'Может читать', 'Drīkst lasīt'), x('The delivery queue of the test environment, with data masked', 'Очередь доставки тестовой среды, данные скрыты', 'Testa vides piegādes rinda, dati maskēti')],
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
            'It ended at the stated time. What support opened is in the audit log.',
            'Он закончился в указанное время. Что открывала поддержка, записано в журнале аудита.',
            'Tā beidzās norādītajā laikā. Tas, ko atbalsts atvēra, ir audita žurnālā.',
          ),
          head: x('Support no longer has access', 'У поддержки больше нет доступа', 'Atbalstam vairs nav piekļuves'),
          paras: [
            x(
              `The access of PactLatch support to ${ORG.name} ended at the stated time. Nobody had to end it by hand.`,
              `Доступ поддержки PactLatch к ${ORG.name} закончился в указанное время. Завершать его вручную не пришлось.`,
              `PactLatch atbalsta piekļuve ${ORG.name} beidzās norādītajā laikā. Nevienam tā nebija jābeidz ar roku.`,
            ),
            x(
              'The audit log lists every record support opened, with the time. Support changed nothing: it had no right to.',
              'В журнале аудита названа каждая запись, которую открывала поддержка, и время. Поддержка ничего не меняла: у неё не было на это права.',
              'Audita žurnālā ir katrs ieraksts, ko atbalsts atvēra, ar laiku. Atbalsts neko nemainīja: tam nebija tādu tiesību.',
            ),
            x(
              'A new access needs a new grant from an administrator.',
              'Для нового доступа нужна новая выдача от администратора.',
              'Jaunai piekļuvei vajadzīga jauna administratora piešķiršana.',
            ),
          ],
          rows: [grantedBy, from, [x('Ended', 'Завершён', 'Beidzās'), until], [x('How it ended', 'Как завершён', 'Kā beidzās'), x('By itself, at the stated time', 'Сам, в указанное время', 'Pati, norādītajā laikā')]],
          order: ['rows', 'paras', 'action'],
          open: [x('Open the audit log', 'Открыть журнал аудита', 'Atvērt audita žurnālu'), w.to('open')],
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
          to: MARA,
          subject: x(
            `Policy ${POLICY.name}: version 8 published, a rollback to version 6`,
            `Политика ${POLICY.name}: опубликована версия 8, откат к версии 6`,
            `Politika ${POLICY.name}: publicēta 8. versija, atgriešanās pie 6. versijas`,
          ),
          preheader: x(
            'Version 7 is not deleted. Decisions made under it stay as they are.',
            'Версия 7 не удалена. Решения, принятые при ней, остаются как есть.',
            '7. versija nav dzēsta. Ar to pieņemtie lēmumi paliek, kā ir.',
          ),
          head: x('Version 8 of the policy is in force', 'Действует версия 8 политики', 'Spēkā ir politikas 8. versija'),
          paras: [
            x(
              `${PEOPLE.admin} published version 8 of the policy ${POLICY.name} in the test environment. It carries the rules of version 6: this is a rollback, published as a new version.`,
              `Версия 8 политики ${POLICY.name} опубликована в тестовой среде; кто опубликовал: ${PEOPLE.admin}. В ней правила версии 6: это откат, опубликованный как новая версия.`,
              `${PEOPLE.admin} publicēja politikas ${POLICY.name} 8. versiju testa vidē. Tajā ir 6. versijas kārtulas: tā ir atgriešanās, kas publicēta kā jauna versija.`,
            ),
            x(
              'No version is deleted. Decisions made under version 7 are not changed, and the history shows which version decided each.',
              'Ни одна версия не удаляется. Решения, принятые при версии 7, не меняются, а в истории видно, какая версия решала каждое.',
              'Neviena versija netiek dzēsta. Ar 7. versiju pieņemtie lēmumi nemainās, un vēsturē redzams, kura versija izlēma katru.',
            ),
          ],
          rows: [
            [x('In force', 'Действует', 'Spēkā'), x('Version 8', 'Версия 8', '8. versija'), 'now'],
            [x('Replaces', 'Заменяет', 'Aizstāj'), x('Version 7', 'Версия 7', '7. versija')],
            [x('Rules of', 'Правила из', 'Kārtulas no'), x('Version 6', 'Версия 6', '6. versija')],
            [x('Published by', 'Кто опубликовал', 'Publicēja'), PEOPLE.admin],
            [x('Published', 'Опубликована', 'Publicēta'), t.day(29, '14:20')],
            [x('Decides everywhere', 'Решает везде', 'Lemj visur'), x('Within 15 minutes', 'В течение 15 минут', '15 minūšu laikā')],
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
  const t = words(locale, w.pair);
  const { d } = t;
  const to = ELIN;
  const why = t.why.ops;
  const silent = noAck(locale);
  const packet: [string, string] = [x('Dispute packet', 'Досье спора', 'Strīda pakete'), IDS.packet];
  // The packet belongs to the person who exported it, so that person gets both messages about it.
  const gone = x('30 Dec 2026, 15:30 EET', '30 декабря 2026, 15:30 EET', '2026. gada 30. decembrim, 15:30 EET');
  const ended = t.day(30, '15:30');
  const states: Record<string, () => AppSpec> = {
    'dead-letter': () =>
      t.letter(
        x('Receipt not acknowledged', 'Ответа о получении квитанции нет', 'Atbildes par kvīts saņemšanu nav'),
        x(
          'Sent to operations when the attempts to deliver a receipt have ended and none was acknowledged.',
          'Отправляется дежурным, когда попытки доставить квитанцию закончились и ни на одну не пришёл ответ о получении.',
          'Tiek sūtīts dežurantiem, kad kvīts piegādes mēģinājumi ir beigušies un neviens nav apstiprināts.',
        ),
        {
          to,
          subject: `${silent.text}: ${x(`receipt ${IDS.receipt}`, `квитанция ${IDS.receipt}`, `kvīts ${IDS.receipt}`)}`,
          preheader: x(
            'The operation itself is not affected. A redelivery never runs it again.',
            'Сама операция не затронута. Повторная доставка никогда не выполняет её заново.',
            'Pati operācija nav skarta. Atkārtota piegāde to nekad neizpilda vēlreiz.',
          ),
          head: `${d.axes.delivery}: ${silent.text}`,
          paras: [
            x(
              'The receipt was sent again and again for 24 hours, and the recipient has not acknowledged it. The attempts have stopped.',
              'Квитанция отправлялась снова и снова 24 часа, но ответа о получении от получателя нет. Попытки прекращены.',
              'Kvīts tika sūtīta atkal un atkal 24 stundas, bet atbildes par saņemšanu no saņēmēja nav. Mēģinājumi ir pārtraukti.',
            ),
            x(
              'What happened in the operation is not changed by this: the action and the fact check are stated as they were.',
              'То, что произошло в операции, от этого не меняется: действие и проверка фактов указаны как были.',
              'Tas, kas notika operācijā, no tā nemainās: darbība un faktu pārbaude ir norādītas, kā bija.',
            ),
            x(
              'From the queue you can send the same receipt once more. That is a redelivery: it never runs the operation again.',
              'Из очереди можно отправить ту же квитанцию ещё раз. Это повторная доставка: она никогда не выполняет операцию заново.',
              'No rindas to pašu kvīti var nosūtīt vēlreiz. Tā ir atkārtota piegāde: tā nekad neizpilda operāciju vēlreiz.',
            ),
          ],
          rows: [
            t.row.action(d.action.committed),
            t.row.ticket(d.at.issued),
            t.row.check(d.check.match),
            t.row.delivery(silent),
            [x('First attempt', 'Первая попытка', 'Pirmais mēģinājums'), d.at.issued],
            [x('Last attempt', 'Последняя попытка', 'Pēdējais mēģinājums'), t.day(30, '14:14')],
            t.inTest,
          ],
          order: ['rows', 'paras', 'action'],
          open: [x('Open the queue', 'Открыть очередь', 'Atvērt rindu'), w.to('open')],
          why,
        },
      ),
    'ack-age': () =>
      t.letter(
        x('Acknowledgment overdue', 'Сообщение о получении задерживается', 'Ziņa par saņemšanu kavējas'),
        x(
          'Sent to operations when a receipt waits too long for an acknowledgment although the recipient answers.',
          'Отправляется дежурным, когда квитанция слишком долго ждёт сообщения о получении, хотя получатель отвечает.',
          'Tiek sūtīts dežurantiem, kad kvīts pārāk ilgi gaida ziņu par saņemšanu, lai gan saņēmējs atbild.',
        ),
        {
          to,
          subject: `${d.delivery.sent_unconfirmed.text}: ${x(`receipt ${IDS.receipt}, 40 minutes`, `квитанция ${IDS.receipt}, 40 минут`, `kvīts ${IDS.receipt}, 40 minūtes`)}`,
          preheader: x(
            'The recipient answers and has not acknowledged the receipt. The runbook says what to check.',
            'Получатель отвечает, но о получении квитанции не сообщил. В инструкции сказано, что проверить.',
            'Saņēmējs atbild, bet par kvīts saņemšanu nav paziņojis. Instrukcijā teikts, ko pārbaudīt.',
          ),
          head: `${d.axes.delivery}: ${d.delivery.sent_unconfirmed.text}`,
          paras: [
            x(
              'The receipt was first sent 40 minutes ago. The address of the recipient answers, and no acknowledgment of this receipt has come back.',
              'Квитанция впервые отправлена 40 минут назад. Адрес получателя отвечает, но сообщение о получении этой квитанции не вернулось.',
              'Kvīts pirmoreiz nosūtīta pirms 40 minūtēm. Saņēmēja adrese atbild, bet ziņa par šīs kvīts saņemšanu nav atgriezusies.',
            ),
            x(
              'An answer without an acknowledgment is not a delivery. The operation itself is not in question and is not run again.',
              'Ответ без сообщения о получении — это не доставка. Сама операция не под вопросом и не выполняется заново.',
              'Atbilde bez ziņas par saņemšanu nav piegāde. Pati operācija nav apšaubīta un netiek izpildīta vēlreiz.',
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
            [x('First sent', 'Впервые отправлена', 'Pirmoreiz nosūtīta'), d.at.issued],
            t.inTest,
            [x('Waiting', 'Ожидание', 'Gaida'), x('40 minutes', '40 минут', '40 minūtes')],
            [x('Recipient last answered', 'Последний ответ получателя', 'Saņēmēja pēdējā atbilde'), t.day(29, '14:54')],
          ],
          order: ['rows', 'paras', 'action'],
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
          rows: [t.row.action(d.action.investigating), t.row.check(d.check.unknown), [t.operation, IDS.operation], [t.sent, d.at.sent], [x('Reserved', 'Зарезервировано', 'Rezervēts'), d.now], t.inTest],
          order: ['rows', 'paras', 'action'],
          open: [x('Open the investigation', 'К расследованию', 'Atvērt izmeklēšanu'), w.to('open')],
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
          to: ALEX,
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
          rows: [packet, [x('Ready', 'Готов', 'Gatavs'), t.day(29, '15:30')], [x('Available until', 'Доступен до', 'Pieejams līdz'), gone, 'now'], t.inTest],
          order: ['rows', 'paras', 'action'],
          open: [x('Open the export', 'Открыть экспорт', 'Atvērt eksportu'), w.to('open')],
          why: t.why.asked,
        },
      ),
    'export-expired': () =>
      t.letter(
        x('Export expired', 'Срок экспорта истёк', 'Eksports beidzies'),
        x('Sent when the time of an export passes. The file is deleted.', 'Отправляется, когда срок экспорта прошёл. Файл удаляется.', 'Tiek sūtīts, kad eksporta termiņš ir pagājis. Fails tiek dzēsts.'),
        {
          to: ALEX,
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
          rows: [packet, [x('Expired', 'Истёк', 'Beidzās'), ended], [x('Downloads', 'Скачивания', 'Lejupielādes'), `1: ${d.recipient.name}, ${t.day(29, '16:02')}`], t.inTest],
          order: ['rows', 'paras', 'action'],
          open: [x('Open the exports', 'Открыть экспорты', 'Atvērt eksportus'), w.to('open')],
          why: t.why.asked,
        },
      ),
  };
  return states[state]?.();
};

const mailIdentity: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale, w.pair);
  const { d, m } = t;
  const forum = SITES.forum;
  const why = t.why.owner;
  const publisher: [string, string] = [x('Publisher', 'Издатель', 'Izdevējs'), agent.publisher];
  const given = x('Given', 'Выдано', 'Piešķirts');
  // Seven days after the offer of 29 December, 13:23 EET.
  const until = x('5 Jan 2027, 13:23 EET', '5 января 2027, 13:23 EET', '2027. gada 5. janvārī, 13:23 EET');
  const k = revocationWords(locale);
  const revSubject = (n: number) => x(`Revocation of Atlas. ${k.share(n)}`, `Отзыв Atlas. ${k.share(n)}`, `Atlas atsaukšana. ${k.share(n)}`);
  // The order of a message about a revocation: what PactLatch stopped, what each site confirmed, what had already been sent.
  const stopped = x(
    'You revoked every access of Atlas at 12:00 EET. PactLatch has refused every new action of Atlas since that moment.',
    'Вы отозвали все доступы Atlas в 12:00 EET. С этого момента PactLatch отклоняет каждое новое действие Atlas.',
    'Jūs atsaucāt visas Atlas piekļuves 12:00 EET. Kopš šī brīža PactLatch noraida katru jaunu Atlas darbību.',
  );
  const asked: [string, string] = [x('Revoked', 'Отозвано', 'Atsaukts'), k.at];
  const pact: [string, string] = ['PactLatch', x('Refuses new actions of Atlas since 12:00 EET', 'Отклоняет новые действия Atlas с 12:00 EET', 'Noraida jaunas Atlas darbības kopš 12:00 EET')];
  // What had left before the revocation, in the words of its page: not known at first, established at 12:06 EET.
  const before = x('Sent before 12:00 EET', 'Отправлено до 12:00 EET', 'Nosūtīts pirms 12:00 EET');
  const inFlight: [string, string] = [before, `${capital(k.hold)}. ${d.action.indeterminate.text}`];
  const settled: [string, string] = [before, `${capital(k.hold)}. ${x('It was not carried out', 'Он не выполнен', 'Tas netika izpildīts')}`];
  // The airline is no fourth site: it holds a grant and no account, so there is nothing it has to confirm.
  const airGrant: [string, string] = [airline.name, x('Its grant ended at PactLatch at 12:00 EET. Atlas has no account there, so nothing is left to confirm', 'Поручение прекращено в PactLatch в 12:00 EET. Аккаунта Atlas там нет, поэтому подтверждать нечего', 'Pilnvarojums PactLatch beidzās 12:00 EET. Atlas konta tur nav, tāpēc nav ko apstiprināt')];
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
          preheader: x('It has an identity and no access to any service yet.', 'У него есть идентичность, но пока нет доступа ни к одному сервису.', 'Tam ir identitāte, bet vēl nav piekļuves nevienam pakalpojumam.'),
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
          open: [x('Open Atlas', 'Открыть Atlas', 'Atvērt Atlas'), w.to('open')],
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
            'Līdz jūsu lēmumam tai nav tiesību. No šīs vēstules nekas netiek apstiprināts.',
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
              'Apstiprināt vai noraidīt varat aizsargātā veidlapā pēc pierakstīšanās. Apstipriniet tikai tad, ja šo instalāciju palaidāt jūs.',
            ),
            x(
              `If nobody decides by ${t.joined('14:15')}, the request is removed and no agent is created.`,
              `Если до ${t.joined('14:15')} никто не решит, заявка будет удалена, и агент не будет создан.`,
              `Ja līdz ${t.joined('14:15')} neviens neizlems, pieteikums tiks dzēsts, un aģents netiks izveidots.`,
            ),
          ],
          rows: [
            [d.c.labels.instance, x('Laptop', 'Ноутбук', 'Klēpjdators')],
            publisher,
            [x('Version', 'Версия', 'Versija'), FIRST],
            [x('Asked', 'Запрошено', 'Lūgts'), t.joined('13:45')],
            [d.c.labels.decideBy, t.joined('14:15')],
            [x('Rights now', 'Права сейчас', 'Tiesības tagad'), t.none],
          ],
          open: [x('Open the request', 'Открыть заявку', 'Atvērt pieteikumu'), w.to('open')],
          why: x(
            'You get this message because the installation named this address as its owner.',
            'Вы получили это письмо, потому что установка указала этот адрес как адрес владельца.',
            'Jūs saņēmāt šo vēstuli, jo instalācija norādīja šo adresi kā īpašnieka adresi.',
          ),
          link: t.untilDeadline(t.joined('14:15')),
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
              'If you did not rotate the key, pause the instance in your account. The fingerprints are on the protected page, not in this email.',
              'Если ключ меняли не вы, приостановите экземпляр в кабинете. Отпечатки ключей находятся на защищённой странице, а не в этом письме.',
              'Ja atslēgu nemainījāt jūs, apturiet eksemplāru kabinetā. Atslēgu nospiedumi ir aizsargātajā lapā, nevis šajā vēstulē.',
            ),
          ],
          rows: [
            [d.c.labels.agent, t.atlas],
            [x('Rotated', 'Заменён', 'Nomainīta'), m.now],
            [x('Old key', 'Старый ключ', 'Vecā atslēga'), x('Revoked for good', 'Отозван навсегда', 'Atsaukta uz visiem laikiem')],
          ],
          order: ['rows', 'paras', 'action'],
          open: [x('Open the instances', 'Открыть экземпляры', 'Atvērt eksemplārus'), w.to('open')],
          fixed: true,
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
              'You can narrow or revoke the access in your account at any time.',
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
          open: [x('Open the connection', 'Открыть подключение', 'Atvērt savienojumu'), w.to('open')],
          why,
        },
      ),
    'revocation-progress': () =>
      t.letter(
        x('Revocation: 1 of 3 confirmed', 'Отзыв: подтверждено на 1 из 3', 'Atsaukšana: apstiprināts 1 no 3'),
        x(
          'Sent when the first site is verified. It gives the same share and the same words as the page of the revocation and as the terminal.',
          'Отправляется, когда проверен первый сайт. В нём та же доля и те же слова, что на странице отзыва и в терминале.',
          'Tiek sūtīts, kad pārbaudīta pirmā vietne. Tajā ir tā pati daļa un tie paši vārdi, kas atsaukuma lapā un terminālī.',
        ),
        {
          subject: revSubject(1),
          preheader: x(
            'PactLatch refuses Atlas since 12:00 EET. Two sites have not confirmed yet: a stored notice is not a confirmation.',
            'PactLatch отклоняет действия Atlas с 12:00 EET. Два сайта ещё не подтвердили: сохранённое уведомление — это не подтверждение.',
            'PactLatch noraida Atlas darbības kopš 12:00 EET. Divas vietnes vēl nav apstiprinājušas: saglabāts paziņojums nav apstiprinājums.',
          ),
          head: k.share(1),
          paras: [
            stopped,
            x(
              'Each site then has to end the access on its own side. A site counts as confirmed only after a separate check shows that it refuses Atlas: a stored notice does not count.',
              'Затем каждый сайт должен прекратить доступ на своей стороне. Сайт считается подтвердившим только после отдельной проверки, которая показала, что он отклоняет Atlas: сохранённое уведомление не считается.',
              'Pēc tam katrai vietnei piekļuve jāizbeidz savā pusē. Vietne tiek skaitīta kā apstiprinājusi tikai pēc atsevišķas pārbaudes, kas parāda, ka tā noraida Atlas: saglabāts paziņojums netiek skaitīts.',
            ),
            x(
              'You get the next message when the count changes, and a separate one if a site does not answer.',
              'Следующее письмо придёт, когда доля изменится, и отдельное — если какой-то сайт не отвечает.',
              'Nākamā vēstule pienāks, kad daļa mainīsies, un atsevišķa — ja kāda vietne neatbild.',
            ),
          ],
          rows: [asked, pact, [SITES.forum.name, `${k.verified.text}, ${t.day(30, '12:01')}`], [SITES.hotel.name, `${k.stored.text}, ${t.day(30, '12:00')}. ${k.late}`], [SITES.shop.name, `${k.unreachable.text}. ${k.late}`], airGrant, inFlight],
          open: [t.open.revocation, w.to('open')],
          why,
        },
      ),
    'revocation-two-of-three': () =>
      t.letter(
        x('Revocation: 2 of 3 confirmed', 'Отзыв: подтверждено на 2 из 3', 'Atsaukšana: apstiprināts 2 no 3'),
        x(
          'Sent when the count changes. The hotel applied the notice, and it counts only from the separate check.',
          'Отправляется, когда доля меняется. Отель применил уведомление, но засчитан только с момента отдельной проверки.',
          'Tiek sūtīts, kad daļa mainās. Viesnīca piemēroja paziņojumu, bet tiek skaitīta tikai no atsevišķās pārbaudes brīža.',
        ),
        {
          subject: revSubject(2),
          preheader: x(
            `${SITES.hotel.name} was checked at 12:06 EET and refuses Atlas. ${SITES.shop.name} has not answered.`,
            `${SITES.hotel.name} проверен в 12:06 EET и отклоняет Atlas. ${SITES.shop.name} не отвечает.`,
            `${SITES.hotel.name} pārbaudīta 12:06 EET un noraida Atlas. ${SITES.shop.name} neatbild.`,
          ),
          head: k.share(2),
          paras: [
            x(
              `${SITES.hotel.name} applied the notice, and a separate check on ${t.day(30, '12:06')} showed that it refuses Atlas. Until that check it was not counted.`,
              `${SITES.hotel.name} применил уведомление, и отдельная проверка ${t.day(30, '12:06')} показала, что он отклоняет Atlas. До этой проверки он не засчитывался.`,
              `${SITES.hotel.name} piemēroja paziņojumu, un atsevišķa pārbaude ${t.day(30, '12:06')} parādīja, ka tā noraida Atlas. Līdz šai pārbaudei tā netika skaitīta.`,
            ),
            x(
              `${SITES.shop.name} is offline and overdue. The notice is delivered again by itself, and PactLatch cannot say that the shop stopped accepting Atlas until it answers and is checked.`,
              `${SITES.shop.name} не в сети, срок подтверждения прошёл. Уведомление доставляется повторно само, и пока магазин не ответит и не будет проверен, PactLatch не может сказать, что он перестал принимать Atlas.`,
              `${SITES.shop.name} ir bezsaistē, un apstiprinājuma termiņš ir pagājis. Paziņojums tiek piegādāts atkārtoti pats, un, kamēr veikals neatbild un nav pārbaudīts, PactLatch nevar teikt, ka tas vairs nepieņem Atlas.`,
            ),
          ],
          rows: [asked, pact, [SITES.forum.name, `${k.verified.text}, ${t.day(30, '12:01')}`], [SITES.hotel.name, `${k.verified.text}, ${t.day(30, '12:06')}`, 'now'], [SITES.shop.name, k.overdue.text], airGrant, settled],
          open: [t.open.revocation, w.to('open')],
          why,
        },
      ),
    'revocation-complete': () =>
      t.letter(
        x('Revocation: 3 of 3 confirmed', 'Отзыв: подтверждено на 3 из 3', 'Atsaukšana: apstiprināts 3 no 3'),
        x(
          'Sent when the last site is verified. Each site has the time of its own check.',
          'Отправляется, когда проверен последний сайт. У каждого сайта указано время его проверки.',
          'Tiek sūtīts, kad pārbaudīta pēdējā vietne. Katrai vietnei norādīts tās pārbaudes laiks.',
        ),
        {
          subject: revSubject(3),
          preheader: x(
            `${SITES.shop.name} came back and was checked at 12:14 EET. No site accepts Atlas.`,
            `${SITES.shop.name} вернулся в сеть и проверен в 12:14 EET. Ни один сайт не принимает Atlas.`,
            `${SITES.shop.name} atgriezās tīklā un pārbaudīts 12:14 EET. Neviena vietne nepieņem Atlas.`,
          ),
          head: k.share(3),
          paras: [
            x(
              `${SITES.shop.name} came back, stored the notice and applied it. A separate check then showed that it refuses Atlas, so all three sites are verified, each by its own check.`,
              `${SITES.shop.name} вернулся в сеть, сохранил уведомление и применил его. Затем отдельная проверка показала, что он отклоняет Atlas, так что проверены все три сайта, каждый своей проверкой.`,
              `${SITES.shop.name} atgriezās tīklā, saglabāja paziņojumu un to piemēroja. Pēc tam atsevišķa pārbaude parādīja, ka tas noraida Atlas, tātad pārbaudītas visas trīs vietnes, katra ar savu pārbaudi.`,
            ),
            x(
              'A late event of the earlier revision changes nothing in this count. This is the last message about this revocation.',
              'Запоздавшее событие прежней версии ничего не меняет в этой доле. Это последнее письмо об этом отзыве.',
              'Novēlots iepriekšējās versijas notikums šo daļu nemaina. Šī ir pēdējā vēstule par šo atsaukumu.',
            ),
          ],
          rows: [asked, [SITES.forum.name, `${k.verified.text}, ${t.day(30, '12:01')}`], [SITES.hotel.name, `${k.verified.text}, ${t.day(30, '12:06')}`], [SITES.shop.name, `${k.verified.text}, ${t.day(30, '12:14')}`, 'now'], airGrant, settled],
          open: [t.open.revocation, w.to('open')],
          why,
        },
      ),
    'revocation-overdue': () =>
      t.letter(
        x('Revocation: two sites are overdue', 'Отзыв: два сайта просрочили подтверждение', 'Atsaukšana: divas vietnes kavē apstiprinājumu'),
        x(
          'Sent when a site has not confirmed 30 seconds after the revocation. It names every such site and says what the person can do.',
          'Отправляется, когда сайт не подтвердил отзыв за 30 секунд. В нём назван каждый такой сайт и сказано, что можно сделать.',
          'Tiek sūtīts, kad vietne nav apstiprinājusi atsaukumu 30 sekundēs. Tajā nosaukta katra šāda vietne un pateikts, ko var darīt.',
        ),
        {
          subject: x(`Revocation of Atlas: ${SITES.hotel.name} and ${SITES.shop.name} have not confirmed`, `Отзыв Atlas: ${SITES.hotel.name} и ${SITES.shop.name} не подтвердили`, `Atlas atsaukšana: ${SITES.hotel.name} un ${SITES.shop.name} nav apstiprinājuši`),
          preheader: x(
            'It is not known whether these two sites still accept Atlas.',
            'Неизвестно, принимают ли эти два сайта Atlas до сих пор.',
            'Nav zināms, vai šīs divas vietnes joprojām pieņem Atlas.',
          ),
          head: x('Two sites have not confirmed within 30 seconds', 'Два сайта не подтвердили отзыв за 30 секунд', 'Divas vietnes nav apstiprinājušas atsaukumu 30 sekundēs'),
          paras: [
            stopped,
            x(
              'Whether these two sites still accept Atlas on their own side is not known. The operator on duty was notified, and sensitive operations at both stay unavailable.',
              'Принимают ли эти два сайта Atlas на своей стороне, неизвестно. Дежурный оператор уведомлён, чувствительные операции на обоих остаются недоступными.',
              'Vai šīs divas vietnes savā pusē joprojām pieņem Atlas, nav zināms. Dežurējošais operators ir informēts, un sensitīvas operācijas abās paliek nepieejamas.',
            ),
            x(
              'On the page of the revocation you can have the notices sent again or ask for a check. You do not have to: both also happen by themselves.',
              'На странице отзыва можно отправить уведомления снова или запросить проверку. Это не обязательно: и то и другое происходит само.',
              'Atsaukuma lapā varat nosūtīt paziņojumus vēlreiz vai lūgt pārbaudi. Tas nav obligāti: abas darbības notiek arī pašas.',
            ),
          ],
          rows: [
            asked,
            [SITES.hotel.name, x(`${k.overdue.text}. Notice stored at 12:00 EET, not applied`, `${k.overdue.text}. Уведомление сохранено в 12:00 EET, не применено`, `${k.overdue.text}. Paziņojums saglabāts 12:00 EET, nav piemērots`), 'now'],
            [SITES.shop.name, x(`${k.overdue.text}. No answer, the notice is not delivered`, `${k.overdue.text}. Ответа нет, уведомление не доставлено`, `${k.overdue.text}. Atbildes nav, paziņojums nav piegādāts`), 'now'],
            [SITES.forum.name, `${k.verified.text}, ${t.day(30, '12:01')}`],
            airGrant,
            inFlight,
            [x('In all', 'Итого', 'Kopā'), `${k.share(1)}, ${t.day(30, '12:02')}`],
          ],
          order: ['rows', 'action', 'paras'],
          open: [t.open.revocation, w.to('open')],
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
          subject: x(`Your appeal ${APPEAL}: accepted`, `Ваша апелляция ${APPEAL}: удовлетворена`, `Jūsu apelācija ${APPEAL}: apmierināta`),
          preheader: x(
            `The confirmation of ${SITES.shop.name} is now recorded as late.`,
            `Подтверждение ${SITES.shop.name} теперь записано как запоздавшее.`,
            `${SITES.shop.name} apstiprinājums tagad ir ierakstīts kā novēlots.`,
          ),
          head: x(`${SITES.shop.name} confirmed late, and the record now says so`, `${SITES.shop.name} подтвердил отзыв с опозданием, теперь это записано`, `${SITES.shop.name} apstiprināja novēloti, un tagad tas ir ierakstīts`),
          paras: [
            x(
              `You disputed how the end of access at ${SITES.shop.name} was recorded: the shop confirmed it at 12:14 EET, after the limit, and the record listed that without calling it late. A person who did not make that record reviewed it.`,
              `Вы оспорили запись о прекращении доступа в ${SITES.shop.name}: магазин подтвердил его в 12:14 EET, позже предела, а в записи не было сказано об опоздании. Апелляцию рассмотрел человек, который эту запись не делал.`,
              `Jūs apstrīdējāt ierakstu par piekļuves izbeigšanu ${SITES.shop.name}: veikals to apstiprināja 12:14 EET, pēc robežas, bet ierakstā nebija teikts, ka tas ir novēlots. Apelāciju izskatīja cilvēks, kurš šo ierakstu neveica.`,
            ),
            x(
              'The time of the confirmation is not changed. The revocation stays confirmed at 3 of 3 sites, and no access of Atlas came back.',
              'Время подтверждения не изменилось. Отзыв остаётся подтверждённым на 3 из 3 сайтов, и ни один доступ Atlas не вернулся.',
              'Apstiprinājuma laiks nav mainīts. Atsaukums paliek apstiprināts 3 no 3 vietnēm, un neviena Atlas piekļuve nav atgriezusies.',
            ),
          ],
          rows: [
            [x('Appeal', 'Апелляция', 'Apelācija'), APPEAL],
            [x('Decision', 'Решение', 'Lēmums'), x('Accepted: the confirmation counts as late', 'Удовлетворена: подтверждение считается запоздавшим', 'Apmierināta: apstiprinājums tiek uzskatīts par novēlotu'), 'now'],
            [x('Limit', 'Предел', 'Robeža'), t.day(30, '12:00:30')],
            [x('Confirmed', 'Подтверждено', 'Apstiprināts'), t.day(30, '12:14')],
            [t.decided, t.day(31, '11:00')],
            [x('Independent review until', 'Независимое рассмотрение до', 'Neatkarīga izskatīšana līdz'), x('14 Jan 2027', '14 января 2027', '2027. gada 14. janvārim')],
          ],
          open: [t.open.decision, w.to('open')],
          why,
        },
      ),
    'transfer-request': () =>
      t.letter(
        x('Transfer awaits a decision', 'Передача ждёт решения', 'Nodošana gaida lēmumu'),
        x(
          'Sent to the person an agent is offered to. The transfer needs their own decision in their own account.',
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
            'Līdz jūsu lēmumam nekas nemainās. Piekrišanas un piekļuves netiek nodotas.',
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
          rows: [[d.c.labels.agent, agent.name], [x('From', 'От', 'No'), PEOPLE.owner], [x('To', 'Кому', 'Kam'), PEOPLE.receiver], [d.c.labels.decideBy, until]],
          open: [x('Open the transfer', 'Открыть передачу', 'Atvērt nodošanu'), w.to('open')],
          why: x(
            `You get this message because ${PEOPLE.owner} named you as the new owner.`,
            `Вы получили это письмо, потому что вы указаны новым владельцем; кто указал: ${PEOPLE.owner}.`,
            `Jūs saņēmāt šo vēstuli, jo ${PEOPLE.owner} norādīja jūs kā jauno īpašnieku.`,
          ),
          link: t.untilDeadline(until),
        },
      ),
    // Not an email. After a permanent bounce nothing is sent: the fact is shown once, in the notification settings, and this page only points there.
    'not-delivered': () => ({
      title: x('No email is sent', 'Письмо не отправляется', 'Vēstule netiek sūtīta'),
      lead: x(
        'After an address rejects mail for good, nothing is sent to it. The account says so in one place, and that place is linked below.',
        'После того как адрес окончательно отклонил письмо, на него ничего не отправляется. Кабинет сообщает об этом в одном месте, и ссылка на него ниже.',
        'Pēc tam, kad adrese neatgriezeniski noraidījusi vēstuli, uz to nekas netiek sūtīts. Kabinets to pasaka vienā vietā, un saite uz to ir zemāk.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Not sent by email', 'Не отправлено письмом', 'Nav nosūtīts e-pastā'), x('Flight booked', 'Рейс забронирован', 'Lidojums rezervēts')],
            [x('Rejected', 'Отклонено', 'Noraidīts'), [ALEX, t.day(29, '14:20')]],
            [x('Where the person sees it', 'Где человек это видит', 'Kur cilvēks to redz'), [t.prefs, x('The notice "Email is not being delivered"', 'Сообщение «Письма не доставляются»', 'Paziņojums «E-pasts netiek piegādāts»')]],
            [x('The notification itself', 'Само уведомление', 'Pats paziņojums'), x('In the account, with every other one', 'В кабинете, вместе со всеми остальными', 'Kabinetā, kopā ar visiem pārējiem')],
          ],
        },
      ],
      acts: { prefs: x('Open notification settings', 'К настройкам уведомлений', 'Uz paziņojumu iestatījumiem') },
    }),
  };
  return states[state]?.();
};

export const d08a: Record<string, Entry> = {
  'D08-INBOX': {
    build: inbox,
    frame: 'console',
    nav: 'home',
    base: 'unread',
    noun: ['your notifications', 'ваши уведомления', 'jūsu paziņojumi'],
    part: ['What each notification is about', 'о чём каждое уведомление', 'par ko ir katrs paziņojums'],
    says: {
      offline: [
        'These are the notifications loaded at 14:15 EET, before the connection was lost. A newer one is not shown until the connection returns, and nothing is marked as read meanwhile.',
        'Это уведомления, загруженные в 14:15 EET, до потери соединения. Более новые не видны, пока соединение не вернётся, и за это время ничего не отмечается прочитанным.',
        'Šie ir paziņojumi, kas ielādēti 14:15 EET, pirms savienojuma zuduma. Jaunāki nav redzami, līdz savienojums atgriežas, un pa to laiku nekas netiek atzīmēts kā izlasīts.',
      ],
      reopen: [
        'The list is as you left it: the filter and what you have read are kept. Nothing was marked as read twice.',
        'Список такой, каким вы его оставили: фильтр и отметки о прочтении сохранены. Ничего не отмечено прочитанным дважды.',
        'Saraksts ir tāds, kādu to atstājāt: filtrs un izlasītā atzīmes ir saglabātas. Nekas nav atzīmēts kā izlasīts divreiz.',
      ],
    },
  },
  'D08-NOTIF-PREFS': {
    build: prefs,
    frame: 'console',
    nav: 'settings',
    base: 'default',
    noun: ['the notification settings', 'настройки уведомлений', 'paziņojumu iestatījumi'],
    part: ['The state of the email address', 'состояние адреса почты', 'e-pasta adreses stāvoklis'],
    says: {
      offline: [
        'These are the settings loaded before the connection was lost. Nothing is saved without a connection, and the earlier settings stay in force.',
        'Это настройки, загруженные до потери соединения. Без соединения ничего не сохраняется, прежние настройки остаются в силе.',
        'Šie ir iestatījumi, kas ielādēti pirms savienojuma zuduma. Bez savienojuma nekas netiek saglabāts, un iepriekšējie iestatījumi paliek spēkā.',
      ],
    },
  },
  'D08-LIVE-NOTICE': {
    build: live,
    frame: 'console',
    nav: 'home',
    base: 'decision',
    noun: ['the notice', 'уведомление', 'paziņojums'],
    path: '/me/notifications/ntf_7k2p',
    part: ['The text of the notice', 'текст уведомления', 'paziņojuma teksts'],
    says: {
      reopen: [
        'The notice is shown again as it arrived. Nothing was decided and nothing was sent twice.',
        'Уведомление показано снова в том виде, в каком пришло. Ничего не решено, и ничего не отправлено дважды.',
        'Paziņojums parādīts vēlreiz tāds, kāds pienāca. Nekas nav izlemts, un nekas nav nosūtīts divreiz.',
      ],
      forbidden: [
        'A notice is shown only to the person it is for. This one does not exist, or it is not yours. Nothing more is shown.',
        'Уведомление видит только тот, кому оно адресовано. Такого уведомления нет, либо оно не ваше. Больше ничего не показано.',
        'Paziņojumu redz tikai tas, kam tas adresēts. Šāda paziņojuma nav, vai tas nav jūsu. Vairāk nekas netiek rādīts.',
      ],
    },
  },
  'D08-LINK': {
    build: landing,
    frame: 'gate',
    base: 'continue',
    noun: ['the link', 'ссылку', 'saite'],
    part: ['The page behind the link', 'страница по ссылке', 'saites lapa'],
    says: {
      stale: [
        'This page has been open for 47 minutes, and the link may have expired meanwhile. Refresh before you sign in.',
        'Эта страница открыта уже 47 минут, и срок ссылки мог за это время истечь. Обновите страницу, прежде чем входить.',
        'Šī lapa ir atvērta jau 47 minūtes, un saites termiņš pa šo laiku varēja beigties. Atsvaidziniet, pirms pierakstāties.',
      ],
    },
  },
  'D08-EXPORT-RECEIPT': {
    build: exporting,
    frame: 'console',
    nav: 'history',
    base: 'choose',
    noun: ['the receipt', 'квитанцию', 'kvīts'],
    part: ['The list of fields that can be hidden', 'список полей, которые можно скрыть', 'slēpjamo lauku saraksts'],
    says: {
      offline: [
        'This is the receipt as it was loaded before the connection was lost. A file is prepared only with a connection, and nothing has left PactLatch.',
        'Это квитанция в том виде, в каком она была загружена до потери соединения. Файл готовится только при наличии соединения, и за пределы PactLatch ничего не передано.',
        'Šī ir kvīts tāda, kāda tā tika ielādēta pirms savienojuma zuduma. Fails tiek gatavots tikai ar savienojumu, un ārpus PactLatch nekas nav nodots.',
      ],
      reopen: [
        'Opening this page again prepared no file and started no download.',
        'Повторное открытие страницы не создало файл и не начало скачивание.',
        'Lapas atkārtota atvēršana nesagatavoja failu un nesāka lejupielādi.',
      ],
    },
  },
  'D08-EMAIL-DECISION': { build: mailDecision, frame: 'channel', channel: 'email', base: 'one-time' },
  'D08-EMAIL-RESULT': { build: mailResult, frame: 'channel', channel: 'email', base: 'committed' },
  'D08-EMAIL-GRANT': { build: mailGrant, frame: 'channel', channel: 'email', base: 'granted' },
  'D08-EMAIL-ACCESS': { build: mailAccess, frame: 'channel', channel: 'email', base: 'invite' },
  'D08-EMAIL-ADMIN': { build: mailAdmin, frame: 'channel', channel: 'email', base: 'credential-created' },
  'D08-EMAIL-OPS': { build: mailOps, frame: 'channel', channel: 'email', base: 'dead-letter' },
  'D08-EMAIL-IDENTITY': { build: mailIdentity, frame: 'channel', channel: 'email', base: 'registered' },
};
