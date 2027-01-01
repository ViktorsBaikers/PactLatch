// D12: consent and grants. The decision on rights and disclosure, and one grant as three values: what was granted, what the site allows, what the agent can do now.
// Every name, identifier, amount and moment is fictional.
import { LIMITS, NOW, SITES, agent, airline, money, type Locale, type Site, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG, PEOPLE } from './common';
import { SHOP_ORDER } from './deal';
import { HOSTS } from './hosts';
import { disclosed as shown, silence, unsent, withheld as kept } from './d10';
import { POLICY, REPLAY, REVOCATION, STAFF } from './ops';

type Rows = [string, Cell | Cell[]][];
type Line = Extract<Block, { kind: 'compare' }>['rows'][number];
type Ring = 'on' | 'asked' | 'off';
// What the flights grant at Linnet Air was asked for, what it has paid for, and the booking of D01 that it cannot cover.
const ASKED = 40000;
const SPENT = 6000;
const ORDER = NOW.total;
const LEFT = airline.limit - SPENT;
// The branch where one more booking of 166.00 EUR was paid: 24.00 EUR is left.
const LATER = 16600;
// Courier, the agent of the organization, and what Quay Forum knows it as.
const COURIER = { name: 'Courier', subject: 'svc-courier-7f2a' };
const HOTEL_LIMIT = LIMITS.reserve ?? 30000;
// The grant at Paper Lantern, with the guidebook it has paid for.
const SHOP_LIMIT = LIMITS.order ?? 5000;
const SHOP_SPENT = 1850;
// The shop of the forum (J02): it knows Atlas by the connection of the forum, and its order right is a grant of its own.
const FORUM_SHOP: Site = { ...SITES.forum, name: HOSTS.WOO.site, domain: HOSTS.WOO.domain };
// What its first order took from the limit.
const FIRST_ORDER = SHOP_ORDER.price + SHOP_ORDER.shipping;

const mono = (text: string): Cell => ({ text, code: true });
const ring = (text: string, tone: Tone, note?: string): Cell => ({ text, tone, note });
// The part of a page that is named when it fails to load.
const part = <T extends object>(value: T) => ({ ...value, part: true }) as T;
const seal = (label: string, said: string, items: { site: SiteId; name: string; status: Cell; ring: Ring; rows?: Rows; link?: Link }[]): Block => ({ kind: 'sites', label, said, items }) as unknown as Block;

// The service the person came from stands in the frame of every decision.
const gate = (locale: Locale, name: string, domain: string): Frame => ({ signed: true, party: { name, domain, status: { text: say3(locale)('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' } } });

const kit = (locale: Locale) => {
  const x = say3(locale);
  const eur = (minor: number) => money(minor, locale);
  const day = (time: string, date = 29) => x(`${date} Dec 2026, ${time} EET`, `${date} декабря 2026, ${time} EET`, `2026. gada ${date}. decembrī, ${time} EET`);
  // The first request of Quay Forum and the answer to it are of the day Atlas joined.
  const first = (time: string) => x(`3 Nov 2026, ${time} EET`, `3 ноября 2026, ${time} EET`, `2026. gada 3. novembrī, ${time} EET`);
  const t = {
    right: x('Right', 'Право', 'Tiesības'),
    read: x('Read threads', 'Читать темы', 'Lasīt tēmas'),
    draft: x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'),
    publish: x('Publish posts', 'Публиковать сообщения', 'Publicēt ierakstus'),
    search: x('Search rooms', 'Искать номера', 'Meklēt numurus'),
    grant: x('Grant', 'Выдать', 'Piešķirt'),
    noGrant: x('Do not grant', 'Не выдавать', 'Nepiešķirt'),
    refuse: x('Refuse', 'Отказаться', 'Atteikties'),
    decideBy: x('Decide by', 'Решить до', 'Izlemt līdz'),
    stop: x('Stop access', 'Остановить доступ', 'Apturēt piekļuvi'),
    hotelTerm: x('Until 31 Jan 2027, 23:59 EET', 'До 31 января 2027, 23:59 EET', 'Līdz 2027. gada 31. janvārim, 23:59 EET'),
    granted: x('Granted', 'Выдано', 'Piešķirts'),
    notGranted: x('Not granted', 'Не выдано', 'Nav piešķirts'),
    asked: x('Asked', 'Запрошено', 'Prasīts'),
    revoked: x('Until you revoke', 'До отзыва', 'Līdz atsaukšanai'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    agent: x('Agent', 'Агент', 'Aģents'),
    term: x('Term', 'Срок', 'Termiņš'),
    purpose: x('Purpose', 'Цель', 'Mērķis'),
    environment: x('Environment', 'Среда', 'Vide'),
    test: x('Test', 'Тестовая', 'Testa'),
    live: x('Live', 'Рабочая', 'Darba'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    active: x('Active', 'Активно', 'Aktīvs'),
    passing: x('Passing on', 'Передача дальше', 'Tālāknodošana'),
    off: x('Off', 'Выключена', 'Izslēgta'),
    setByRequest: x('Set by the request', 'Задано запросом', 'Noteikts pieprasījumā'),
    connections: x('Open the connections', 'Открыть подключения', 'Atvērt savienojumus'),
    history: x('History of decisions', 'История решений', 'Lēmumu vēsture'),
    revoke: x('Revoke the grant', 'Отозвать поручение', 'Atsaukt pilnvarojumu'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    // What the grant at Hotel Linden covers, in the words every page uses.
    oneStay: x(`up to ${eur(HOTEL_LIMIT)} in total, one booking`, `всего до ${eur(HOTEL_LIMIT)}, одна бронь`, `kopā līdz ${eur(HOTEL_LIMIT)}, viena rezervācija`),
    as: x('as', 'как', 'kā'),
    meterHead: [x('Measure', 'Показатель', 'Rādītājs'), x('Now', 'Сейчас', 'Tagad'), x('Limit', 'Предел', 'Robeža'), x('How it is known', 'Откуда известно', 'Kā zināms')] as [string, string, string, string],
    widen: x('To allow more', 'Чтобы разрешить больше', 'Lai atļautu vairāk'),
    widenSaid: x(
      'Not from this page. The agent asks again, and you decide on that request with its purpose and its limits.',
      'Не с этой страницы. Агент запрашивает снова, и вы решаете по этому запросу с его целью и лимитами.',
      'Ne no šīs lapas. Aģents prasa vēlreiz, un jūs lemjat par šo pieprasījumu ar tā mērķi un limitiem.',
    ),
  };
  return { x, eur, day, first, t, until: x('28 Feb 2027, 23:59 EET', '28 февраля 2027, 23:59 EET', '2027. gada 28. februārim, 23:59 EET') };
};

const consent: AppBuild = (state, locale, w) => {
  const { x, eur, day, first, t, until } = kit(locale);
  const forum = gate(locale, SITES.forum.name, SITES.forum.domain);
  const hotel = gate(locale, SITES.hotel.name, SITES.hotel.domain);
  const shop = gate(locale, FORUM_SHOP.name, FORUM_SHOP.domain);
  const air = gate(locale, airline.name, airline.domain);
  const orders = x(`Order up to ${eur(SHOP_LIMIT)} in total`, `Заказывать всего до ${eur(SHOP_LIMIT)}`, `Pasūtīt kopā līdz ${eur(SHOP_LIMIT)}`);
  const forumStays = x('Reading and writing drafts stay as they are', 'Чтение и черновики остаются как есть', 'Lasīšana un melnraksti paliek, kā ir');
  const limit = eur(airline.limit);
  const asked = eur(ASKED);
  // The one list of what a service learns about the agent: the six facts of the passport (d10.ts), in its order, then what no service receives.
  const disclosed = (site: Site): Block => ({ kind: 'facts', rows: [...shown(locale, site).slice(0, 5), [x('Version', 'Версия', 'Versija'), ring(x('As declared, not verified', 'Как заявлена, не проверена', 'Kā deklarēta, nav pārbaudīta'), 'open')], kept(locale, site.name)] });
  const pick = (name: string, label: string, hint: string, value?: string): Field => ({ name, label, hint, value, required: true, choices: [['grant', t.grant], ['no', t.noGrant]] });
  const perPost = x(
    'Cannot be a standing right. Quay Forum takes each post only with your approval of that post.',
    'Не может быть постоянным правом. Quay Forum принимает каждое сообщение только с вашим одобрением этого сообщения.',
    'Nevar būt pastāvīgas tiesības. Quay Forum pieņem katru ierakstu tikai ar jūsu apstiprinājumu šim ierakstam.',
  );
  const knows = (site: Site): Cell[] => [mono(site.link), x('and five more facts: the issuer, the mark "Agent", a confirmed owner, the publisher, the declared version', 'и ещё пять сведений: эмитент, отметка «Агент», подтверждённый владелец, издатель, заявленная версия', 'un vēl piecas ziņas: emitents, atzīme «Aģents», apstiprināts īpašnieks, izdevējs, deklarētā versija')];
  // The request of Quay Forum as one form: each right stands once, with its own answer.
  const rights = (): Block => ({
    kind: 'form',
    action: w.to('grant-selected'),
    submit: x('Grant what I chose', 'Выдать выбранное', 'Piešķirt izvēlēto'),
    cancel: { ...w.link('deny', x('Refuse all', 'Отказаться от всего', 'Atteikties no visa'), 'quiet'), decides: true },
    note: x('Answer both rights first: with no answer nothing is sent.', 'Сначала ответьте по обоим правам: без ответа ничего не отправляется.', 'Vispirms atbildiet par abām tiesībām: bez atbildes nekas netiek nosūtīts.'),
    fields: [
      pick('read', t.read, x('To find the threads you follow. Public sections only, until you revoke it.', 'Находить темы, за которыми вы следите. Только открытые разделы, пока вы не отзовёте.', 'Lai atrastu tēmas, kurām sekojat. Tikai publiskās sadaļas, līdz atsaucat.')),
      pick('draft', t.draft, x('To prepare replies for you to check. Drafts of member-42 only, until you revoke it.', 'Готовить ответы, которые вы проверите. Только черновики member-42, пока вы не отзовёте.', 'Lai sagatavotu atbildes, ko pārbaudīsiet. Tikai member-42 melnraksti, līdz atsaucat.')),
      { name: 'publish', label: t.publish, readonly: true, value: x('Cannot be granted here', 'Здесь выдать нельзя', 'Šeit piešķirt nevar'), hint: perPost },
    ],
  });
  // The same answer after a send that got no reply. It may be in force already, so it is sent again as it was, or taken back.
  const again = (): Block => ({
    kind: 'form',
    action: w.to('grant-selected'),
    submit: x('Send my decision again', 'Отправить решение снова', 'Nosūtīt lēmumu vēlreiz'),
    cancel: { ...w.link('deny', x('Withdraw my decision', 'Отозвать решение', 'Atsaukt lēmumu'), 'quiet'), decides: true },
    note: x('If you withdraw: whatever arrived is taken back.', 'Если отозвать: всё, что дошло, будет снято.', 'Ja atsauksiet: viss, kas nonāca, tiks atņemts.'),
    fields: [
      { name: 'read', label: t.read, readonly: true, value: t.grant, hint: x('Your choice at 14:15 EET', 'Ваш выбор в 14:15 EET', 'Jūsu izvēle 14:15 EET') },
      { name: 'draft', label: t.draft, readonly: true, value: t.grant, hint: x('Your choice at 14:15 EET', 'Ваш выбор в 14:15 EET', 'Jūsu izvēle 14:15 EET') },
      { name: 'publish', label: t.publish, readonly: true, value: x('Cannot be granted here', 'Здесь выдать нельзя', 'Šeit piešķirt nevar'), hint: perPost },
    ],
  });
  const threeRights = x('Quay Forum asks for three rights', 'Quay Forum просит три права', 'Quay Forum prasa trīs tiesības');
  // open: the page of every detail is one press away. After a send without an answer it is not, so nobody leaves with the outcome open.
  const atForum = (open = true): Block => ({
    kind: 'facts',
    rows: [
      [t.decideBy, first('14:45')],
      [x('Quay Forum learns', 'Quay Forum узнаёт', 'Quay Forum uzzina'), [...knows(SITES.forum), ...(open ? [{ text: x('Each detail and its purpose', 'Каждое сведение и его цель', 'Katra ziņa un tās mērķis'), href: w.to('disclosure') }] : [])]],
      kept(locale, SITES.forum.name),
    ],
  });
  // A withdrawal says where what the service answers later is found.
  const later = (site: string): Rows[number] => [x('Its confirmation', 'Его подтверждение', 'Tā apstiprinājums'), x(`Will appear under Connections, at ${site}`, `Появится в разделе «Подключения», у ${site}`, `Parādīsies sadaļā «Savienojumi», pie ${site}`)];
  const toList = { connections: { text: t.connections, kind: 'quiet' as const } };
  // A refusal is a record of its own: what was asked and by whom, what stays, and what was sent. A receipt of the service is never assumed.
  const no = (frame: Frame, site: { name: string; link: string }, asked: string, stays: string, title = x('You refused', 'Вы отказались', 'Jūs atteicāties'), time = '14:10', on = day(time)): AppSpec => ({
    title,
    frame,
    lead: x(
      'Nothing was granted. Atlas gets a final answer and does not ask again on its own.',
      'Ничего не выдано. Atlas получает окончательный ответ и сам повторно не спрашивает.',
      'Nekas netika piešķirts. Atlas saņem galīgu atbildi un pats atkārtoti nejautā.',
    ),
    marks: [
      [x('Your answer', 'Ваш ответ', 'Jūsu atbilde'), ring(x('Refused', 'Отказ', 'Atteikums'), 'over', on)],
      [x(`Answer to ${site.name}`, `Ответ для ${site.name}`, `Atbilde pakalpojumam ${site.name}`), ring(x('Sent', 'Отправлен', 'Nosūtīta'), 'open', x(`${time} EET, receipt not confirmed yet`, `${time} EET, получение пока не подтверждено`, `${time} EET, saņemšana vēl nav apstiprināta`))],
    ],
    blocks: [
      {
        kind: 'facts',
        rows: [
          [x('Who asked', 'Кто просил', 'Kas prasīja'), [agent.name, { text: '', note: x(`as ${site.link} at ${site.name}`, `как ${site.link} в ${site.name}`, `kā ${site.link} pakalpojumā ${site.name}`) }]],
          [x('Refused', 'В чём отказано', 'Kas atteikts'), asked],
          [x('Still works', 'Продолжает работать', 'Joprojām darbojas'), stays],
          [x('Its confirmation', 'Его подтверждение', 'Tā apstiprinājums'), x('Changes nothing: nothing was granted', 'Ничего не изменит: ничего не выдано', 'Neko nemainīs: nekas netika piešķirts')],
          [x('To change your mind', 'Чтобы передумать', 'Lai pārdomātu'), x('A new request has to start with you. A refusal never turns into consent later.', 'Новый запрос должен начаться с вас. Отказ никогда не превращается в согласие.', 'Jauns pieprasījums jāsāk jums. Atteikums nekad nekļūst par piekrišanu.')],
        ],
      },
    ],
    acts: toList,
  });
  // An answer that got no reply was taken back. PactLatch knows its own end of it; the service either confirmed the withdrawal, or has not yet.
  // at: the service whose line in the list will carry the confirmation, where that is not who. confirmed: the moment of its confirmation. account: false where the service holds nothing of the agent and has nothing to confirm.
  const takenBack = (frame: Frame, of: { had: string; sent: string; time: string; first?: boolean; who: string; at?: string; stays?: string; done?: string; confirmed?: string; account?: boolean }): AppSpec => {
    const on = of.first ? first(of.time) : day(of.time);
    const told = of.account === false
      ? ring(x('Nothing to confirm', 'Подтверждать нечего', 'Nav ko apstiprināt'), 'held', x('no account there', 'аккаунта там нет', 'konta tur nav'))
      : of.confirmed
        ? ring(x('Confirmed', 'Подтверждено', 'Apstiprināts'), 'held', `${of.confirmed} EET`)
        : ring(x('Not confirmed yet', 'Пока не подтверждено', 'Vēl nav apstiprināts'), 'open', x(`told at ${of.time} EET`, `уведомлён в ${of.time} EET`, `paziņots ${of.time} EET`));
    return {
      title: of.confirmed ? x('Your withdrawal is confirmed', 'Ваш отзыв решения подтверждён', 'Jūsu atsaukums ir apstiprināts') : x('Your withdrawal is recorded', 'Ваш отзыв решения записан', 'Jūsu atsaukums ir ierakstīts'),
      frame,
      lead: of.confirmed
        ? x(`${of.who} confirmed that nothing of your earlier decision is in force there.`, `${of.who} подтвердил, что по вашему прежнему решению там ничего не действует.`, `${of.who} apstiprināja, ka no jūsu iepriekšējā lēmuma tur nekas nav spēkā.`)
        : of.account === false
          ? x(`PactLatch gives nothing under your earlier decision since ${of.time} EET, whether it had arrived or not.`, `С ${of.time} EET PactLatch ничего не выдаёт по вашему прежнему решению, дошло оно или нет.`, `Kopš ${of.time} EET PactLatch pēc jūsu iepriekšējā lēmuma neko neizdod, vai tas bija nonācis vai ne.`)
          : x(`PactLatch gives nothing more under your earlier decision since ${of.time} EET. If ${of.who} already had it, ${of.who} is told that it is withdrawn.`, `С ${of.time} EET PactLatch больше ничего не выдаёт по вашему прежнему решению. Если ${of.who} его уже получил, ему сообщают, что оно отозвано.`, `Kopš ${of.time} EET PactLatch pēc jūsu iepriekšējā lēmuma vairs neko neizdod. Ja ${of.who} to jau bija saņēmis, tam paziņo, ka tas ir atsaukts.`),
      marks: [
        [x('Your withdrawal', 'Ваш отзыв', 'Jūsu atsaukums'), ring(x('Recorded', 'Записан', 'Ierakstīts'), 'held', on)],
        [of.who, told],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('What you withdrew', 'Что вы отозвали', 'Ko jūs atsaucāt'), [of.had, x(`sent ${of.sent} EET`, `отправлено в ${of.sent} EET`, `nosūtīts ${of.sent} EET`)]],
            ...(of.done ? [[x('Done under it', 'Сделано по нему', 'Paveikts ar to'), of.done] as Rows[number]] : []),
            ...(of.account === false ? [] : [of.confirmed ? ([x('Still expected', 'Ещё ожидается', 'Vēl gaidāms'), x(`Nothing more from ${of.who}`, `От ${of.who} больше ничего`, `No ${of.who} vairs nekas`)] as Rows[number]) : later(of.at ?? of.who)]),
            ...(of.stays ? [[x('Still works', 'Продолжает работать', 'Joprojām darbojas'), of.stays] as Rows[number]] : []),
            [x('To change your mind', 'Чтобы передумать', 'Lai pārdomātu'), x('A new request has to start with you.', 'Новый запрос должен начаться с вас.', 'Jauns pieprasījums jāsāk jums.')],
          ],
        },
      ],
      acts: toList,
    };
  };
  // A decision that got no answer: it may be in force already, so it is sent again as it was, or taken back.
  const unanswered = (frame: Frame, of: { title: string; lead: string; sent: string; at: string; back: string }): AppSpec => ({
    title: of.title,
    frame,
    lead: of.lead,
    top: unsent(locale, w.pair, false),
    blocks: [{ kind: 'facts', rows: [[x('You sent', 'Вы отправили', 'Jūs nosūtījāt'), [of.sent, of.at]]] }],
    acts: {
      grant: { text: x('Send my decision again', 'Отправить решение снова', 'Nosūtīt lēmumu vēlreiz'), kind: 'primary', says: x('The same decision is never recorded twice.', 'Одно и то же решение дважды не записывается.', 'Viens un tas pats lēmums divreiz netiek ierakstīts.') },
      deny: { text: x('Withdraw my decision', 'Отозвать решение', 'Atsaukt lēmumu'), kind: 'quiet', says: of.back },
    },
  });
  // The four things a person is asked about are never one page with one button. Each decision names which of them it is.
  const kinds = (now: 0 | 1 | 2 | 3, said: [string, string, string, string]): Block => ({
    kind: 'parts',
    items: [x('Sign-in', 'Вход', 'Pierakstīšanās'), x('Disclosure', 'Раскрытие сведений', 'Ziņu atklāšana'), x('Standing grant', 'Постоянное поручение', 'Pastāvīgs pilnvarojums'), x('Approval of one operation', 'Одобрение одной операции', 'Vienas operācijas apstiprināšana')].map((title, i) => ({
      title,
      status: i === now ? ring(x('This decision', 'Это решение', 'Šis lēmums'), 'alert') : ring(x('Not this decision', 'Не это решение', 'Nav šis lēmums'), 'over'),
      by: said[i],
    })),
  });
  const flow = (at: number): Block => ({
    kind: 'steps',
    label: x('Steps of the decision', 'Шаги решения', 'Lēmuma soļi'),
    items: [x('Who asks', 'Кто просит', 'Kas prasa'), x('Limits', 'Лимиты', 'Limiti'), x('Confirm', 'Подтверждение', 'Apstiprinājums')],
    at,
  });
  // The flights grant as it will stand, line by line.
  const summary = (): Rows => [
    [t.service, [airline.name, mono(airline.domain)]],
    [t.agent, [agent.name, { text: '', note: `${t.as} ${airline.link}` }]],
    [x('Allowed', 'Разрешено', 'Atļauts'), x('Book a flight for one passenger: you', 'Бронировать рейс для одного пассажира: вас', 'Rezervēt lidojumu vienam pasažierim: jums')],
    [x('In total', 'Всего', 'Kopā'), x(`up to ${limit}, in no more than 2 bookings`, `до ${limit}, не более 2 броней`, `līdz ${limit}, ne vairāk kā 2 rezervācijas`)],
    [t.term, x(`until ${until}`, `до ${until}`, `līdz ${until}`)],
    [t.environment, t.test],
    [t.passing, t.off],
  ];
  const confirming = (top: Block[], items: { link: Link; says: string }[]): AppSpec => ({
    title: x(`Grant Atlas up to ${limit} at ${airline.name}?`, `Выдать Atlas до ${limit} в ${airline.name}?`, `Piešķirt Atlas līdz ${limit} pie ${airline.name}?`),
    frame: air,
    top: [flow(2), ...top],
    blocks: [
      { kind: 'facts', rows: summary() },
      {
        kind: 'choices',
        items,
      },
    ],
  });
  const states: Record<string, () => AppSpec> = {
    'requested-granted': () => ({
      title: threeRights,
      frame: forum,
      lead: x(
        'Atlas wants to act at Quay Forum as member-42. Decide on each right yourself: nothing is chosen for you.',
        'Atlas хочет действовать на Quay Forum как member-42. Решите по каждому праву сами: за вас ничего не выбрано.',
        'Atlas vēlas rīkoties Quay Forum kā member-42. Lemiet par katrām tiesībām pats: jūsu vietā nekas nav izvēlēts.',
      ),
      blocks: [atForum(), rights()],
      events: { expired: x('The request expired', 'Запрос истёк', 'Pieprasījums beidzās'), 'not-sent': silence(locale) },
    }),
    'not-sent': () => ({
      title: threeRights,
      frame: forum,
      top: unsent(locale, w.pair),
      blocks: [again(), atForum(false)],
    }),
    withdrawn: () => ({
      ...takenBack(forum, { had: x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'), sent: '14:15', time: '14:17', first: true, who: SITES.forum.name }),
      events: { confirmed: x('Quay Forum confirms', 'Quay Forum подтверждает', 'Quay Forum apstiprina') },
    }),
    'withdrawn-confirmed': () => takenBack(forum, { had: x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti'), sent: '14:15', time: '14:17', first: true, who: SITES.forum.name, confirmed: '14:18', done: x('Nothing: Atlas read and wrote nothing at Quay Forum', 'Ничего: Atlas ничего не читал и не писал на Quay Forum', 'Nekas: Atlas neko nelasīja un nerakstīja Quay Forum') }),
    'partial-grant': () => ({
      title: x('Read and draft are granted; publishing is not', 'Чтение и черновики выданы; публикация — нет', 'Lasīšana un melnraksti piešķirti; publicēšana nav'),
      frame: forum,
      lead: x(
        'Atlas can read and write drafts at Quay Forum as member-42.',
        'Atlas может читать и писать черновики на Quay Forum как member-42.',
        'Atlas var lasīt un rakstīt melnrakstus Quay Forum kā member-42.',
      ),
      blocks: [
        {
          kind: 'compare',
          caption: x('What was asked and what you granted', 'Что запрошено и что вы выдали', 'Kas prasīts un ko jūs piešķīrāt'),
          cols: [x('Quay Forum asked', 'Quay Forum запросил', 'Quay Forum prasīja'), x('You granted', 'Вы выдали', 'Jūs piešķīrāt')],
          same: x('Asked and granted', 'Запрошено и выдано', 'Prasīts un piešķirts'),
          rows: [
            { term: t.read, both: t.revoked },
            { term: t.draft, both: t.revoked },
            { term: t.publish, a: t.asked, b: ring(t.notGranted, 'over'), changed: true, why: perPost },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('If Atlas tries to publish', 'Если Atlas попытается опубликовать', 'Ja Atlas mēģinās publicēt'), x('Refused before any write. Atlas is told the reason: the right was not granted.', 'Отказ до любой записи. Atlas получает причину: право не выдано.', 'Atteikums pirms jebkādas rakstīšanas. Atlas uzzina iemeslu: tiesības nav piešķirtas.')],
            [x('To publish one post', 'Чтобы опубликовать одну запись', 'Lai publicētu vienu ierakstu'), x('Atlas asks, and you approve that post with its text in front of you', 'Atlas спрашивает, и вы одобряете эту запись, видя её текст', 'Atlas jautā, un jūs apstiprināt šo ierakstu, redzot tā tekstu')],
            [x('Recorded', 'Записано', 'Ierakstīts'), first('14:15')],
          ],
        },
      ],
      acts: {
        done: { text: x('Return to Quay Forum', 'Вернуться на Quay Forum', 'Atgriezties Quay Forum'), kind: 'primary' },
        'open-grant': { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' },
      },
    }),
    disclosure: () => ({
      title: x('What Quay Forum is told', 'Что сообщается Quay Forum', 'Kas tiek paziņots Quay Forum'),
      frame: forum,
      lead: x(
        'Six details are required: without them Atlas cannot be connected. One more is optional and stays off until you turn it on.',
        'Шесть сведений обязательны: без них Atlas подключить нельзя. Ещё одно необязательно и остаётся выключенным, пока вы его не включите.',
        'Sešas ziņas ir obligātas: bez tām Atlas pievienot nevar. Vēl viena ir izvēles un paliek izslēgta, līdz to ieslēdzat.',
      ),
      blocks: [
        { kind: 'head', text: x('Required', 'Обязательные', 'Obligātās') },
        disclosed(SITES.forum),
        { kind: 'head', text: x('Optional', 'Необязательные', 'Izvēles') },
        {
          kind: 'form',
          action: w.to('continue'),
          submit: x('Keep and go back', 'Сохранить и вернуться', 'Saglabāt un atgriezties'),
          fields: [
            {
              name: 'contact',
              label: x('A contact address for replies', 'Контактный адрес для ответов', 'Kontaktadrese atbildēm'),
              options: [['no', x('Not shared', 'Не сообщается', 'Netiek paziņota')], ['yes', x('Share it with Quay Forum', 'Сообщить Quay Forum', 'Paziņot Quay Forum')]],
              value: 'no',
              hint: x(
                'Asked by Quay Forum so its moderators can write to you. The connection works without it.',
                'Запрошен Quay Forum, чтобы модераторы могли вам написать. Подключение работает и без него.',
                'Prasa Quay Forum, lai moderatori varētu jums rakstīt. Savienojums darbojas arī bez tās.',
              ),
            },
          ],
        },
      ],
    }),
    extension: () => ({
      title: x('Hotel Linden asks for one more detail', 'Hotel Linden просит ещё одно сведение', 'Hotel Linden prasa vēl vienu ziņu'),
      frame: hotel,
      lead: x('A new decision about one field. What you agreed before stays as it was, whatever you answer.', 'Новое решение об одном поле. То, на что вы согласились раньше, остаётся как было, что бы вы ни ответили.', 'Jauns lēmums par vienu lauku. Tas, kam piekritāt iepriekš, paliek kā bija, lai ko jūs atbildētu.'),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('Asked now', 'Запрошено сейчас', 'Prasīts tagad'),
              rows: [
                [x('Field', 'Поле', 'Lauks'), x('What Atlas does', 'Чем занимается Atlas', 'Ko Atlas dara')],
                [x('Value', 'Значение', 'Vērtība'), x('"Books travel for its owner"', '«Бронирует поездки для владельца»', '«Rezervē ceļojumus īpašniekam»')],
                [t.purpose, x('To show staff why an agent holds a room', 'Показать персоналу, почему номер держит агент', 'Parādīt personālam, kāpēc numuru tur aģents')],
                [t.decideBy, day('14:40')],
              ],
            },
            {
              title: x('Agreed before, unchanged', 'Согласовано раньше, без изменений', 'Saskaņots iepriekš, bez izmaiņām'),
              rows: [
                [x('Hotel Linden knows', 'Hotel Linden знает', 'Hotel Linden zina'), knows(SITES.hotel)],
                [x('Rights', 'Права', 'Tiesības'), x(`Search rooms; reserve a stay: ${t.oneStay}, only with free cancellation`, `Искать номера; бронировать проживание: ${t.oneStay}, только с бесплатной отменой`, `Meklēt numurus; rezervēt uzturēšanos: ${t.oneStay}, tikai ar bezmaksas atcelšanu`)],
              ],
            },
          ],
        },
        // Each decision is its own record: the one made at another service is one press away and is not touched by this one.
        { kind: 'facts', rows: [[x('Another decision of yours, not touched by this one', 'Другое ваше решение, это его не затрагивает', 'Cits jūsu lēmums, šis to neskar'), [x('Quay Forum: reading and drafts granted, publishing not', 'Quay Forum: чтение и черновики разрешены, публикация нет', 'Quay Forum: lasīšana un melnraksti atļauti, publicēšana nav'), { text: x('Open that decision', 'Открыть то решение', 'Atvērt to lēmumu'), href: w.to('earlier') }]]] },
      ],
      acts: {
        grant: {
          text: x('Share this field', 'Сообщить это поле', 'Paziņot šo lauku'),
          says: x('Hotel Linden receives this one field. Nothing else changes.', 'Hotel Linden получает это одно поле. Больше ничего не меняется.', 'Hotel Linden saņem šo vienu lauku. Nekas cits nemainās.'),
        },
        deny: {
          text: t.refuse,
          says: x('Hotel Linden receives nothing new. Atlas keeps its rights there.', 'Hotel Linden не получает ничего нового. Atlas сохраняет свои права там.', 'Hotel Linden nesaņem neko jaunu. Atlas saglabā savas tiesības tur.'),
        },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'extension-not-sent': () =>
      unanswered(hotel, {
        title: x('Is the field shared?', 'Сообщено ли поле?', 'Vai lauks ir paziņots?'),
        lead: x('You agreed to share "What Atlas does". Until an answer comes, Hotel Linden may already see it.', 'Вы согласились сообщить «Чем занимается Atlas». Пока ответа нет, Hotel Linden, возможно, уже видит это поле.', 'Jūs piekritāt paziņot «Ko Atlas dara». Kamēr atbildes nav, Hotel Linden to, iespējams, jau redz.'),
        sent: x('Share one field with Hotel Linden', 'Сообщить одно поле Hotel Linden', 'Paziņot vienu lauku Hotel Linden'),
        at: day('14:10'),
        back: x('If it arrived, it is taken back, and the hotel is told to stop showing the field.', 'Если оно дошло, оно будет снято, и отелю сообщат, что показывать поле больше нельзя.', 'Ja tas nonāca, tas tiks atņemts, un viesnīcai paziņos, ka lauku vairs rādīt nedrīkst.'),
      }),
    'extension-withdrawn': () => takenBack(hotel, { had: x('The field "What Atlas does"', 'Поле «Чем занимается Atlas»', 'Lauks «Ko Atlas dara»'), sent: '14:10', time: '14:12', who: SITES.hotel.name, stays: x('Everything you agreed before', 'Всё, на что вы согласились раньше', 'Viss, kam piekritāt iepriekš') }),
    'extension-granted': () => ({
      title: x('You agreed to share one more field', 'Вы согласились сообщить ещё одно поле', 'Jūs piekritāt paziņot vēl vienu lauku'),
      frame: hotel,
      lead: x('Hotel Linden may see "What Atlas does". This is a record of its own: your earlier decisions are not rewritten.', 'Hotel Linden может видеть «Чем занимается Atlas». Это отдельная запись: прежние решения не переписываются.', 'Hotel Linden drīkst redzēt «Ko Atlas dara». Šis ir atsevišķs ieraksts: iepriekšējie lēmumi netiek pārrakstīti.'),
      marks: [
        [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), ring(x('Recorded', 'Записано', 'Ierakstīts'), 'held', day('14:10'))],
        [x('To Hotel Linden', 'Для Hotel Linden', 'Hotel Linden'), ring(x('Sent', 'Отправлено', 'Nosūtīts'), 'open', x('14:10 EET, receipt not confirmed yet', '14:10 EET, получение пока не подтверждено', '14:10 EET, saņemšana vēl nav apstiprināta'))],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('The field', 'Поле', 'Lauks'), x('What Atlas does: "Books travel for its owner"', 'Чем занимается Atlas: «Бронирует поездки для владельца»', 'Ko Atlas dara: «Rezervē ceļojumus īpašniekam»')],
            [x('Rights of Atlas there', 'Права Atlas там', 'Atlas tiesības tur'), x('The same as before', 'Те же, что и раньше', 'Tās pašas, kas iepriekš')],
            [x('To stop sharing it', 'Чтобы перестать сообщать', 'Lai pārtrauktu paziņošanu'), x('Withdraw the field in the passport of Atlas', 'Отзовите поле в паспорте Atlas', 'Atsauciet lauku Atlas pasē')],
          ],
        },
      ],
      acts: {
        open: { text: x('See what Hotel Linden sees', 'Что видит Hotel Linden', 'Skatīt, ko redz Hotel Linden'), kind: 'quiet' },
        connections: { text: t.connections, kind: 'plain' },
      },
    }),
    'extension-denied': () => ({
      ...no(
        hotel,
        SITES.hotel,
        x('The field "What Atlas does"', 'Поле «Чем занимается Atlas»', 'Lauks «Ko Atlas dara»'),
        x('Everything you agreed before: searching, and reserving inside both limits', 'Всё, на что вы согласились раньше: поиск и бронирование в пределах обоих лимитов', 'Viss, kam piekritāt iepriekš: meklēšana un rezervēšana abu limitu robežās'),
      ),
      lead: x('Hotel Linden does not get this field. The rights of Atlas there are unchanged.', 'Hotel Linden не получает это поле. Права Atlas там не изменились.', 'Hotel Linden šo lauku nesaņem. Atlas tiesības tur nav mainījušās.'),
    }),
    'version-change': () => ({
      title: x('Version 2.2 of Atlas asks for consent', 'Версия 2.2 агента Atlas просит согласия', 'Atlas versija 2.2 lūdz piekrišanu'),
      frame: forum,
      lead: x('Version 2.1 works under your consent. Version 2.2 asks for more than you granted, so the consent does not pass to it by itself.', 'Версия 2.1 работает по вашему согласию. Версия 2.2 просит больше, чем вы выдали, поэтому согласие само на неё не переходит.', 'Versija 2.1 darbojas ar jūsu piekrišanu. Versija 2.2 prasa vairāk, nekā jūs piešķīrāt, tāpēc piekrišana pati uz to nepāriet.'),
      blocks: [
        {
          kind: 'compare',
          caption: x('What version 2.1 holds and what version 2.2 asks', 'Что есть у версии 2.1 и что просит версия 2.2', 'Kas ir versijai 2.1 un ko prasa versija 2.2'),
          cols: [x('Version 2.1 holds', 'Есть у версии 2.1', 'Ir versijai 2.1'), x('Version 2.2, asked', 'Версия 2.2, запрошено', 'Versija 2.2, prasīts')],
          same: x('The same in both', 'Одинаково в обеих', 'Vienādi abās'),
          rows: [
            { term: t.read, both: t.revoked },
            { term: t.draft, both: t.revoked },
            { term: t.publish, a: x('Asked, not granted', 'Запрошено, не выдано', 'Prasīts, nav piešķirts'), b: t.asked, changed: true, why: perPost },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Version 2.2 declared by', 'Версию 2.2 объявил', 'Versiju 2.2 paziņoja'), [x(`The publisher, ${agent.publisher}`, `Издатель, ${agent.publisher}`, `Izdevējs, ${agent.publisher}`), ring(x('Not verified', 'Не проверена', 'Nav pārbaudīta'), 'open')]],
            [x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), x('Keeps both rights until version 2.2 replaces it', 'Сохраняет оба права, пока её не заменит версия 2.2', 'Patur abas tiesības, līdz to aizstāj versija 2.2')],
            [t.decideBy, day('14:40')],
          ],
        },
      ],
      acts: {
        grant: {
          text: x('Keep both rights', 'Оставить оба права', 'Paturēt abas tiesības'),
          says: x('Version 2.2 gets the two rights version 2.1 had. Publishing is not granted.', 'Версия 2.2 получает два права, которые были у версии 2.1. Публикация не выдаётся.', 'Versija 2.2 saņem abas tiesības, kas bija versijai 2.1. Publicēšana netiek piešķirta.'),
        },
        deny: {
          text: t.refuse,
          says: x('Version 2.2 gets nothing at Quay Forum. Version 2.1 keeps its rights.', 'Версия 2.2 не получает на Quay Forum ничего. Версия 2.1 сохраняет свои права.', 'Versija 2.2 Quay Forum nesaņem neko. Versija 2.1 patur savas tiesības.'),
        },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'version-not-sent': () =>
      unanswered(forum, {
        title: x('Does version 2.2 have the rights?', 'Есть ли права у версии 2.2?', 'Vai versijai 2.2 ir tiesības?'),
        lead: x('You kept both rights for version 2.2. Until an answer comes, it may already hold them.', 'Вы оставили оба права версии 2.2. Пока ответа нет, она, возможно, уже ими обладает.', 'Jūs paturējāt abas tiesības versijai 2.2. Kamēr atbildes nav, tai tās, iespējams, jau ir.'),
        sent: x('Reading and drafts for version 2.2', 'Чтение и черновики для версии 2.2', 'Lasīšana un melnraksti versijai 2.2'),
        at: day('14:10'),
        back: x('If it arrived, it is taken back: version 2.2 gets nothing, and version 2.1 keeps its rights.', 'Если оно дошло, оно будет снято: версия 2.2 ничего не получит, а версия 2.1 сохранит права.', 'Ja tas nonāca, tas tiks atņemts: versija 2.2 neko nesaņems, un versija 2.1 paturēs tiesības.'),
      }),
    'version-withdrawn': () => takenBack(forum, { had: x('Reading and drafts for version 2.2', 'Чтение и черновики для версии 2.2', 'Lasīšana un melnraksti versijai 2.2'), sent: '14:10', time: '14:12', who: SITES.forum.name, stays: x('Version 2.1, with both rights', 'Версия 2.1, с обоими правами', 'Versija 2.1 ar abām tiesībām') }),
    'version-granted': () => ({
      title: x('Version 2.2 keeps both rights', 'Версия 2.2 сохраняет оба права', 'Versija 2.2 patur abas tiesības'),
      frame: forum,
      lead: x(
        'Reading and drafts pass to version 2.2 when it replaces version 2.1. Publishing is still not granted.',
        'Чтение и черновики перейдут к версии 2.2, когда она заменит версию 2.1. Публикация по-прежнему не выдана.',
        'Lasīšana un melnraksti pāries versijai 2.2, kad tā aizstās versiju 2.1. Publicēšana joprojām nav piešķirta.',
      ),
      marks: [
        [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), ring(x('Recorded', 'Записано', 'Ierakstīts'), 'held', day('14:10'))],
        [x('Works now', 'Работает сейчас', 'Darbojas tagad'), ring(x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), 'lit')],
      ],
      blocks: [
        {
          kind: 'rights',
          label: x('Rights of version 2.2 at Quay Forum', 'Права версии 2.2 на Quay Forum', 'Versijas 2.2 tiesības Quay Forum'),
          items: [
            { name: t.read, said: t.revoked },
            { name: t.draft, said: t.revoked },
            { name: t.publish, said: x('Not granted: each post needs your approval', 'Не выдано: каждое сообщение требует вашего одобрения', 'Nav piešķirts: katram ierakstam vajadzīgs jūsu apstiprinājums'), refused: true },
          ],
        },
        { kind: 'facts', rows: [[x('Your consent of 3 Nov 2026', 'Ваше согласие от 3 ноября 2026', 'Jūsu piekrišana, 2026. gada 3. novembris'), x('Not rewritten: this decision is a record of its own', 'Не переписано: это решение записано отдельно', 'Nav pārrakstīta: šis lēmums ir atsevišķs ieraksts')]] },
      ],
      acts: toList,
    }),
    'version-denied': () => ({
      ...no(
        forum,
        SITES.forum,
        x('Reading, drafts and publishing for version 2.2', 'Чтение, черновики и публикация для версии 2.2', 'Lasīšana, melnraksti un publicēšana versijai 2.2'),
        x('Version 2.1 keeps reading and drafts. Version 2.2 can do nothing at Quay Forum.', 'Версия 2.1 сохраняет чтение и черновики. Версия 2.2 ничего не может на Quay Forum.', 'Versija 2.1 patur lasīšanu un melnrakstus. Versija 2.2 Quay Forum neko nevar.'),
        x('You refused version 2.2', 'Вы отказались от версии 2.2', 'Jūs atteicāties no versijas 2.2'),
      ),
      lead: x('Nothing was granted to version 2.2.', 'Версии 2.2 ничего не выдано.', 'Versijai 2.2 nekas netika piešķirts.'),
    }),
    'two-approvers': () => ({
      title: x('One of two approvals is recorded', 'Записано одно из двух одобрений', 'Ierakstīts viens no diviem apstiprinājumiem'),
      frame: { signed: true, user: PEOPLE.curator },
      lead: x(
        'Courier may write and book again only when two different people approve. You can close this page: the request stays open.',
        'Courier снова сможет писать и бронировать, только когда одобрят два разных человека. Страницу можно закрыть: запрос остаётся открытым.',
        'Courier atkal drīkstēs rakstīt un rezervēt tikai tad, kad apstiprinās divi dažādi cilvēki. Lapu var aizvērt: lūgums paliek atvērts.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: PEOPLE.curator, status: ring(x('Approved', 'Одобрено', 'Apstiprināts'), 'held', day('14:02')), by: x('You, as the new curator of Courier', 'Вы, как новый куратор Courier', 'Jūs kā jaunais Courier kurators') },
            { title: PEOPLE.admin, status: ring(x('Awaited', 'Ожидается', 'Tiek gaidīts'), 'open', x(`until ${day('14:02', 30)}`, `до ${day('14:02', 30)}`, 'līdz 2026. gada 30. decembrim, 14:02 EET')), by: x(`Asked at 14:02 EET as the owner of ${ORG.name}`, `Запрошен в 14:02 EET как владелец ${ORG.name}`, `Uzaicināts plkst. 14:02 EET kā ${ORG.name} īpašnieks`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('What is decided', 'О чём решение', 'Par ko ir lēmums'), x(`Courier writes drafts in Announcements at Quay Forum and books flights at ${airline.name}`, `Courier пишет черновики в разделе Announcements на Quay Forum и бронирует рейсы в ${airline.name}`, `Courier raksta melnrakstus Quay Forum sadaļā Announcements un rezervē lidojumus pie ${airline.name}`)],
            [t.environment, t.test],
            [x('Until both approve', 'Пока не одобрят оба', 'Kamēr nav apstiprinājuši abi'), ring(x('Courier can only read', 'Courier может только читать', 'Courier var tikai lasīt'), 'lit')],
            [x('A refusal, or no answer in time', 'Отказ или нет ответа в срок', 'Atteikums vai nav atbildes laikā'), x('Your approval lapses and nothing is granted', 'Ваше одобрение теряет силу, ничего не выдаётся', 'Jūsu apstiprinājums zaudē spēku, nekas netiek piešķirts')],
          ],
        },
      ],
      acts: { agents: { text: x('Agents of the organization', 'Агенты организации', 'Organizācijas aģenti'), kind: 'quiet' } },
      events: {
        'second-approved': x(`${PEOPLE.admin} approved`, `Второй человек одобрил: ${PEOPLE.admin}`, `${PEOPLE.admin} apstiprināja`),
        'second-refused': x(`${PEOPLE.admin} refused`, `Отказ от второго человека: ${PEOPLE.admin}`, `${PEOPLE.admin} atteica`),
      },
    }),
    'second-refused': () => ({
      title: x(`${PEOPLE.admin} refused`, `${PEOPLE.admin}: отказ`, `${PEOPLE.admin} atteica`),
      frame: { signed: true, user: PEOPLE.curator },
      lead: x(
        'Your approval no longer counts, and nothing was granted. Courier still only reads.',
        'Ваше одобрение больше не действует, ничего не выдано. Courier по-прежнему только читает.',
        'Jūsu apstiprinājums vairs nav spēkā, un nekas netika piešķirts. Courier joprojām tikai lasa.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: PEOPLE.curator, status: ring(x('Lapsed', 'Утратило силу', 'Zaudējis spēku'), 'over', day('14:20')), by: x('Your approval of 14:02 EET', 'Ваше одобрение от 14:02 EET', 'Jūsu apstiprinājums, 14:02 EET') },
            { title: PEOPLE.admin, status: ring(x('Refused', 'Отказ', 'Atteikums'), 'over', day('14:20')), by: x(`As the owner of ${ORG.name}`, `Как владелец ${ORG.name}`, `Kā ${ORG.name} īpašnieks`) },
          ],
        },
        { kind: 'facts', rows: [[x('Reason given', 'Указанная причина', 'Norādītais iemesls'), x('"Announcements needs no flights. Ask for drafts alone."', '«Разделу Announcements рейсы не нужны. Запросите только черновики».', '«Sadaļai Announcements lidojumi nav vajadzīgi. Lūdziet tikai melnrakstus.»')], [x('To ask again', 'Чтобы запросить снова', 'Lai lūgtu vēlreiz'), x('Start from Courier. Both people decide anew.', 'Начните со страницы Courier. Оба решают заново.', 'Sāciet no Courier lapas. Abi lemj no jauna.')]] },
      ],
      acts: { agents: { text: x('Agents of the organization', 'Агенты организации', 'Organizācijas aģenti'), kind: 'quiet' } },
    }),
    'hotel-limits': () => ({
      title: x('Atlas asks to reserve at Hotel Linden', 'Atlas просит бронировать в Hotel Linden', 'Atlas prasa rezervēt Hotel Linden'),
      frame: hotel,
      lead: x(
        `Without asking you, and only inside both limits: ${t.oneStay}, and free cancellation. Any other booking comes to you.`,
        `Не спрашивая вас и только в пределах обоих ограничений: ${t.oneStay}, и с бесплатной отменой. Любая другая бронь приходит к вам.`,
        `Jums nejautājot un tikai abu ierobežojumu robežās: ${t.oneStay}, un ar bezmaksas atcelšanu. Jebkura cita rezervācija nonāk pie jums.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('3 offers and what the two limits do with each', '3 предложения и что с каждым делают два ограничения', '3 piedāvājumi un ko ar katru dara abi ierobežojumi'),
          head: [x('Offer', 'Предложение', 'Piedāvājums'), x(`Up to ${eur(HOTEL_LIMIT)}`, `До ${eur(HOTEL_LIMIT)}`, `Līdz ${eur(HOTEL_LIMIT)}`), x('Free cancellation', 'Бесплатная отмена', 'Bezmaksas atcelšana'), x('What happens', 'Что происходит', 'Kas notiek')],
          rows: [
            { cells: [x(`${eur(29900)}, free cancellation`, `${eur(29900)}, бесплатная отмена`, `${eur(29900)}, bezmaksas atcelšana`), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), x('Atlas reserves without asking', 'Atlas бронирует, не спрашивая', 'Atlas rezervē, nejautājot')] },
            { cells: [x(`${eur(29900)}, cancellation for a fee`, `${eur(29900)}, отмена платная`, `${eur(29900)}, atcelšana par maksu`), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), ring(x('Fails', 'Не соблюдено', 'Nav spēkā'), 'alert'), x('Comes to you', 'Приходит к вам', 'Nonāk pie jums')] },
            { cells: [x(`${eur(30100)}, free cancellation`, `${eur(30100)}, бесплатная отмена`, `${eur(30100)}, bezmaksas atcelšana`), ring(x('Fails', 'Не соблюдено', 'Nav spēkā'), 'alert'), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), x('Comes to you', 'Приходит к вам', 'Nonāk pie jums')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('The most it can cost', 'Самое большее, во что обойдётся', 'Lielākās iespējamās izmaksas'), x(`${eur(HOTEL_LIMIT)} in total: one booking under this grant, and no second one`, `Всего ${eur(HOTEL_LIMIT)}: одна бронь по этому поручению, второй не будет`, `Kopā ${eur(HOTEL_LIMIT)}: viena rezervācija ar šo pilnvarojumu, otras nebūs`)],
            [t.search, x('Asked too. It costs nothing.', 'Тоже запрошено. Ничего не стоит.', 'Arī prasīts. Neko nemaksā.')],
            [t.term, t.hotelTerm],
            [t.decideBy, day('14:40')],
            [x('Hotel Linden learns', 'Hotel Linden узнаёт', 'Hotel Linden uzzina'), knows(SITES.hotel)],
          ],
        },
      ],
      acts: {
        grant: {
          text: x('Grant with both limits', 'Выдать с обоими лимитами', 'Piešķirt ar abiem limitiem'),
          says: x('Atlas searches, and reserves only when both limits hold.', 'Atlas ищет номера, а бронирует только при соблюдении обоих ограничений.', 'Atlas meklē numurus, bet rezervē tikai tad, ja ir spēkā abi ierobežojumi.'),
        },
        deny: { text: t.refuse, says: x('Atlas gets no rights at Hotel Linden.', 'Atlas не получает прав в Hotel Linden.', 'Atlas nesaņem tiesības Hotel Linden.') },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'hotel-not-sent': () =>
      unanswered(hotel, {
        title: x('Is the grant in force?', 'Действует ли поручение?', 'Vai pilnvarojums ir spēkā?'),
        lead: x(`You sent a grant at Hotel Linden: ${t.oneStay}. Until an answer comes, Atlas may already be able to reserve under it.`, `Вы отправили поручение в Hotel Linden: ${t.oneStay}. Пока ответа нет, Atlas, возможно, уже может бронировать по нему.`, `Jūs nosūtījāt pilnvarojumu pie Hotel Linden: ${t.oneStay}. Kamēr atbildes nav, Atlas, iespējams, jau var rezervēt ar to.`),
        sent: x('Search and reserve, inside both limits', 'Поиск и бронирование в пределах обоих лимитов', 'Meklēt un rezervēt abu limitu robežās'),
        at: day('14:07'),
        back: x('If it arrived, it is taken back, and Atlas gets no rights at Hotel Linden.', 'Если оно дошло, оно будет снято, и прав в Hotel Linden у Atlas не будет.', 'Ja tas nonāca, tas tiks atņemts, un Atlas nebūs tiesību Hotel Linden.'),
      }),
    'hotel-withdrawn': () => takenBack(hotel, { had: x(`The grant: ${t.oneStay}`, `Поручение: ${t.oneStay}`, `Pilnvarojums: ${t.oneStay}`), sent: '14:07', time: '14:09', who: SITES.hotel.name, stays: x('The connection, without any right', 'Подключение без каких-либо прав', 'Savienojums bez jebkādām tiesībām') }),
    'hotel-denied': () =>
      no(
        hotel,
        SITES.hotel,
        x(`Search rooms, and reserve a stay: ${t.oneStay}, with free cancellation`, `Искать номера и бронировать проживание: ${t.oneStay}, с бесплатной отменой`, `Meklēt numurus un rezervēt uzturēšanos: ${t.oneStay}, ar bezmaksas atcelšanu`),
        x('The connection, without any right, and your own account at Hotel Linden', 'Подключение без каких-либо прав и ваш собственный аккаунт в Hotel Linden', 'Savienojums bez jebkādām tiesībām un jūsu paša konts Hotel Linden'),
        undefined,
        '14:07',
      ),
    'shop-order': () => ({
      title: x(`Atlas asks to order at ${FORUM_SHOP.name}`, `Atlas просит заказывать в ${FORUM_SHOP.name}`, `Atlas prasa pasūtīt pie ${FORUM_SHOP.name}`),
      frame: shop,
      lead: x(
        `One new right for ${FORUM_SHOP.link}: up to ${eur(SHOP_LIMIT)} for all orders together. The connection stays the same.`,
        `Одно новое право для ${FORUM_SHOP.link}: до ${eur(SHOP_LIMIT)} за все заказы вместе. Подключение остаётся прежним.`,
        `Vienas jaunas tiesības ${FORUM_SHOP.link}: līdz ${eur(SHOP_LIMIT)} par visiem pasūtījumiem kopā. Savienojums paliek tas pats.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.decideBy, day('13:50')],
            [t.term, t.revoked],
            [t.environment, t.test],
            [x('Rights at the forum', 'Права на форуме', 'Tiesības forumā'), forumStays],
            [x('The shop learns', 'Магазин узнаёт', 'Veikals uzzina'), x('Nothing new: the six facts Quay Forum already has', 'Ничего нового: шесть сведений, которые уже есть у Quay Forum', 'Neko jaunu: sešas ziņas, kas Quay Forum jau ir')],
            kept(locale, FORUM_SHOP.name),
          ],
        },
      ],
      acts: {
        grant: {
          text: x('Grant the order right', 'Выдать право заказывать', 'Piešķirt tiesības pasūtīt'),
          says: x('Nothing is ordered now. The shop still asks you to confirm the first order.', 'Сейчас ничего не заказывается. Первый заказ магазин всё равно попросит вас подтвердить.', 'Tagad nekas netiek pasūtīts. Pirmo pasūtījumu veikals tik un tā lūgs apstiprināt.'),
        },
        deny: { text: t.refuse, says: x('Atlas orders nothing there. It keeps its rights at the forum.', 'Atlas там ничего не заказывает. Права на форуме сохраняются.', 'Atlas tur neko nepasūta. Tiesības forumā saglabājas.') },
      },
      events: { 'not-sent': silence(locale) },
    }),
    'shop-order-not-sent': () =>
      unanswered(shop, {
        title: x('Is the order right in force?', 'Действует ли право заказывать?', 'Vai tiesības pasūtīt ir spēkā?'),
        lead: x(`You sent the right to order up to ${eur(SHOP_LIMIT)} in total. Until an answer comes, it may already be in force.`, `Вы отправили право заказывать всего до ${eur(SHOP_LIMIT)}. Пока ответа нет, оно, возможно, уже действует.`, `Jūs nosūtījāt tiesības pasūtīt kopā līdz ${eur(SHOP_LIMIT)}. Kamēr atbildes nav, tās, iespējams, jau ir spēkā.`),
        sent: orders,
        at: day('13:23'),
        back: x('If it arrived, it is taken back. Reading and drafts at the forum stay.', 'Если оно дошло, оно будет снято. Чтение и черновики на форуме остаются.', 'Ja tas nonāca, tas tiks atņemts. Lasīšana un melnraksti forumā paliek.'),
      }),
    'shop-order-withdrawn': () => takenBack(shop, { had: orders, sent: '13:23', time: '13:25', who: FORUM_SHOP.name, at: SITES.forum.name, stays: x('Reading and drafts at Quay Forum', 'Чтение и черновики на Quay Forum', 'Lasīšana un melnraksti Quay Forum') }),
    'shop-granted': () => ({
      title: x(`Atlas may order at ${FORUM_SHOP.name}`, `Atlas может заказывать в ${FORUM_SHOP.name}`, `Atlas drīkst pasūtīt pie ${FORUM_SHOP.name}`),
      frame: shop,
      lead: x('This decision orders nothing by itself.', 'Само это решение ничего не заказывает.', 'Šis lēmums pats neko nepasūta.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [orders, ring(t.granted, 'held', day('13:23'))],
            [x('Rights at the forum', 'Права на форуме', 'Tiesības forumā'), forumStays],
            [x('Name there', 'Имя там', 'Vārds tur'), [mono(FORUM_SHOP.link), x('the same member, no second account', 'тот же участник, второго аккаунта нет', 'tas pats dalībnieks, otra konta nav')]],
            [t.term, t.revoked],
          ],
        },
      ],
      acts: { 'open-grant': { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'quiet' } },
      events: { 'order-asked': x('Atlas asks for its first order', 'Atlas просит о первом заказе', 'Atlas lūdz pirmo pasūtījumu') },
    }),
    'shop-denied': () => no(shop, FORUM_SHOP, orders, x('The connection, and reading and writing drafts at Quay Forum', 'Подключение, чтение и черновики на Quay Forum', 'Savienojums, lasīšana un melnraksti Quay Forum'), undefined, '13:23'),
    'policy-activation': () => ({
      title: x(`Version ${POLICY.draft} of ${POLICY.name} can be published`, `Версию ${POLICY.draft} политики ${POLICY.name} можно опубликовать`, `Politikas ${POLICY.name} versiju ${POLICY.draft} var publicēt`),
      frame: { signed: true, user: STAFF.admin },
      lead: x(
        `Version ${POLICY.published} stays in force until ${STAFF.owner} approves. Copying the dry run into a draft published nothing.`,
        `Версия ${POLICY.published} действует, пока ${STAFF.owner} не одобрит новую. Копирование пробного прогона в черновик ничего не опубликовало.`,
        `Versija ${POLICY.published} ir spēkā, līdz ${STAFF.owner} apstiprina jauno. Izmēģinājuma kopēšana melnrakstā neko nepublicēja.`,
      ),
      marks: [
        [x('In force', 'Действует', 'Spēkā'), ring(x(`Version ${POLICY.published}`, `Версия ${POLICY.published}`, `Versija ${POLICY.published}`), 'lit')],
        [x('Draft', 'Черновик', 'Melnraksts'), ring(x(`Version ${POLICY.draft}, not published`, `Версия ${POLICY.draft}, не опубликована`, `Versija ${POLICY.draft}, nav publicēta`), 'open', STAFF.admin)],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('What changes', 'Что меняется', 'Kas mainās'), x(`A request above ${POLICY.threshold(locale)} needs consent`, `Для запроса дороже ${POLICY.threshold(locale)} нужно согласие`, `Pieprasījumam virs ${POLICY.threshold(locale)} vajadzīga piekrišana`)],
            [x('The dry run', 'Пробный прогон', 'Izmēģinājums'), x(`${REPLAY.toConsent + REPLAY.toReview} of ${REPLAY.total} synthetic requests are decided differently; ${REPLAY.noFacts} lacked facts`, `${REPLAY.toConsent + REPLAY.toReview} из ${REPLAY.total} синтетических запросов получают иное решение; для ${REPLAY.noFacts} не хватило фактов`, `${REPLAY.toConsent + REPLAY.toReview} no ${REPLAY.total} sintētiskajiem pieprasījumiem saņem citu lēmumu; ${REPLAY.noFacts} trūka faktu`)],
            [t.environment, t.test],
            [x('Who asks', 'Кто запрашивает', 'Kas lūdz'), x(`${STAFF.admin}, the author. The author cannot approve.`, `${STAFF.admin}, автор. Автор одобрить не может.`, `${STAFF.admin}, autore. Autors apstiprināt nevar.`)],
            [x('Who approves', 'Кто одобряет', 'Kas apstiprina'), x(`${STAFF.owner}, the draft exactly as it is now. A changed draft needs a new request.`, `${STAFF.owner}, черновик в точности в нынешнем виде. Изменённому черновику нужен новый запрос.`, `${STAFF.owner}, melnrakstu tieši tādu, kāds tas ir tagad. Mainītam melnrakstam vajadzīgs jauns lūgums.`)],
          ],
        },
      ],
      acts: {
        approve: { text: x('Go to the request', 'Перейти к запросу', 'Doties uz pieprasījumu'), kind: 'primary' },
        back: { text: x('Back to the dry-run report', 'Назад к отчёту о прогоне', 'Pie izmēģinājuma pārskata'), kind: 'quiet' },
      },
    }),
    narrow: () => ({
      title: threeRights,
      frame: forum,
      lead: x(
        'Atlas gets only what you grant below, as member-42. Publishing is asked and not offered here.',
        'Atlas получит только то, что вы выдадите ниже, как member-42. Публикация запрошена, но здесь не выдаётся.',
        'Atlas saņems tikai to, ko zemāk piešķirsiet, kā member-42. Publicēšana ir prasīta, bet šeit netiek piešķirta.',
      ),
      blocks: [
        rights(),
        { kind: 'head', text: x('Details', 'Подробности', 'Sīkāka informācija') },
        {
          kind: 'facts',
          rows: [
            [t.decideBy, first('14:45')],
            [x('Request', 'Запрос', 'Pieprasījums'), mono('req_3h8k2m5w')],
            [x('Scopes as the service names them', 'Права в записи сервиса', 'Tiesības pakalpojuma pierakstā'), mono('forum.read forum.draft forum.publish')],
          ],
        },
        disclosed(SITES.forum),
      ],
    }),
    denied: () =>
      no(
        forum,
        SITES.forum,
        x('Reading, drafts and publishing', 'Чтение, черновики и публикация', 'Lasīšana, melnraksti un publicēšana'),
        x('The connection, without any right, and your own account at Quay Forum', 'Подключение без каких-либо прав и ваш собственный аккаунт на Quay Forum', 'Savienojums bez jebkādām tiesībām un jūsu paša konts Quay Forum'),
        undefined,
        '14:15',
        first('14:15'),
      ),
    expired: () => ({
      title: x('The request expired', 'Запрос истёк', 'Pieprasījums ir beidzies'),
      frame: forum,
      lead: x(
        'Nobody decided on the request of Quay Forum before 14:45 EET, so it ended by itself. Nothing was granted and nothing was disclosed.',
        'По запросу Quay Forum никто не принял решения до 14:45 EET, поэтому он завершился сам. Ничего не выдано и ничего не раскрыто.',
        'Par Quay Forum pieprasījumu neviens nelēma līdz 14:45 EET, tāpēc tas beidzās pats. Nekas nav piešķirts, un nekas nav atklāts.',
      ),
      marks: [
        [x('Request', 'Запрос', 'Pieprasījums'), ring(x('Expired', 'Истёк', 'Beidzies'), 'over', first('14:45'))],
        [x('Granted', 'Выдано', 'Piešķirts'), ring(t.nothing, 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Atlas gets', 'Atlas получает', 'Atlas saņem'), x('"Expired": a final answer, not a refusal by you', '«Истёк»: окончательный ответ, а не ваш отказ', '«Beidzies»: galīga atbilde, nevis jūsu atteikums')],
            [x('To decide after all', 'Чтобы всё же решить', 'Lai tomēr lemtu'), x('Atlas signs in at Quay Forum again and a new request reaches you', 'Atlas снова входит на Quay Forum, и к вам приходит новый запрос', 'Atlas vēlreiz pierakstās Quay Forum, un pie jums nonāk jauns pieprasījums')],
            [x('Still expected', 'Ещё ожидается', 'Vēl gaidāms'), x('Nothing from Quay Forum: there is no decision to confirm', 'От Quay Forum ничего: подтверждать нечего', 'No Quay Forum nekas: nav lēmuma, ko apstiprināt')],
          ],
        },
      ],
      acts: toList,
    }),
    review: () => ({
      title: x('Atlas asks for a standing grant', 'Atlas просит постоянное поручение', 'Atlas prasa pastāvīgu pilnvarojumu'),
      frame: air,
      lead: x(
        `Atlas asks to book flights at ${airline.name} without asking you each time, up to ${asked} in total.`,
        `Atlas просит право бронировать рейсы в ${airline.name}, не спрашивая вас каждый раз, всего до ${asked}.`,
        `Atlas prasa tiesības rezervēt lidojumus pie ${airline.name}, katru reizi jums nejautājot, kopā līdz ${asked}.`,
      ),
      top: [flow(0)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Who asks', 'Кто просит', 'Kas prasa'), [agent.name, { text: '', note: x('your agent, installation Laptop', 'ваш агент, установка «Ноутбук»', 'jūsu aģents, instalācija «Klēpjdators»') }]],
            [x('Publisher', 'Издатель', 'Izdevējs'), [agent.publisher, ring(x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), 'held')]],
            [x('Version', 'Версия', 'Versija'), [agent.version, ring(x('Not verified', 'Не проверена', 'Nav pārbaudīta'), 'open')]],
            [t.term, x(`until ${until}`, `до ${until}`, `līdz ${until}`)],
            [t.environment, [t.test, { text: '', note: x('no real money moves', 'настоящие деньги не списываются', 'īsta nauda netiek iekasēta') }]],
          ],
        },
        kinds(2, [
          x(`Done earlier: Atlas is connected to ${airline.name} as ${airline.link}.`, `Сделано раньше: Atlas подключён к ${airline.name} как ${airline.link}.`, `Izdarīts agrāk: Atlas ir savienots ar ${airline.name} kā ${airline.link}.`),
          x(`${airline.name} learns nothing new from this.`, `${airline.name} из этого не узнаёт ничего нового.`, `${airline.name} no tā neuzzina neko jaunu.`),
          x('Atlas acts inside the limits without asking you.', 'Atlas действует в пределах лимитов, не спрашивая вас.', 'Atlas rīkojas limitu robežās, jums nejautājot.'),
          x('Any booking outside the limits still comes to you, one by one.', 'Любая бронь за пределами лимитов по-прежнему приходит к вам, по одной.', 'Jebkura rezervācija ārpus limitiem joprojām nonāk pie jums, pa vienai.'),
        ]),
      ],
      acts: {
        continue: { text: x('Set the limits', 'Задать лимиты', 'Iestatīt limitus'), kind: 'primary' },
        deny: { text: t.refuse, kind: 'quiet' },
      },
    }),
    limits: () => ({
      title: x('Limits of the grant', 'Лимиты поручения', 'Pilnvarojuma limiti'),
      frame: air,
      lead: x(
        'The fields hold what Atlas asked for. Lower any of them; nothing is granted until you confirm on the next step.',
        'В полях указано то, что запросил Atlas. Любое можно уменьшить; пока вы не подтвердите на следующем шаге, ничего не выдаётся.',
        'Laukos ir tas, ko prasīja Atlas. Jebkuru var samazināt; kamēr neapstiprināt nākamajā solī, nekas netiek piešķirts.',
      ),
      top: [flow(1)],
      blocks: [
        {
          kind: 'form',
          action: w.to('continue'),
          submit: x('Review the summary', 'Проверить итог', 'Pārskatīt kopsavilkumu'),
          cancel: { ...w.link('deny', t.refuse, 'quiet'), decides: true },
          fields: [
            { name: 'recipient', label: x('Recipient', 'Получатель', 'Saņēmējs'), readonly: true, value: `${airline.name}, ${airline.domain}`, hint: t.setByRequest },
            { name: 'action', label: x('Action', 'Действие', 'Darbība'), readonly: true, value: x('Book a flight', 'Забронировать рейс', 'Rezervēt lidojumu'), hint: t.setByRequest },
            { name: 'resource', label: x('For whom', 'Для кого', 'Kam'), readonly: true, value: x('One passenger: you', 'Один пассажир: вы', 'Viens pasažieris: jūs'), hint: t.setByRequest },
            { name: 'seats', label: x('Seats in one booking', 'Мест в одной брони', 'Vietas vienā rezervācijā'), value: '1', required: true },
            { name: 'currency', label: x('Currency', 'Валюта', 'Valūta'), readonly: true, value: 'EUR', hint: x(`Set by ${airline.name}`, `Задана ${airline.name}`, `Nosaka ${airline.name}`) },
            { name: 'each', label: x('One booking, up to', 'Одна бронь, до', 'Viena rezervācija, līdz'), value: x('400.00', '400,00', '400,00'), required: true, hint: x(`Asked: ${asked}`, `Запрошено: ${asked}`, `Prasīts: ${asked}`) },
            { name: 'total', label: x('All bookings together, up to', 'Все брони вместе, до', 'Visas rezervācijas kopā, līdz'), value: x('400.00', '400,00', '400,00'), required: true, hint: x(`Until the grant ends. Asked: ${asked}`, `До конца поручения. Запрошено: ${asked}`, `Līdz pilnvarojuma beigām. Prasīts: ${asked}`) },
            { name: 'count', label: x('Number of bookings', 'Число броней', 'Rezervāciju skaits'), value: '2', required: true, hint: x('Asked: 2', 'Запрошено: 2', 'Prasīts: 2') },
            {
              name: 'until',
              label: x('Ends', 'Заканчивается', 'Beidzas'),
              options: [['full', until], ['1d', day('09:00', 30)]],
              value: 'full',
              hint: x(`Asked: until ${until}`, `Запрошено: до ${until}`, `Prasīts: līdz ${until}`),
            },
            { name: 'env', label: t.environment, readonly: true, value: t.test, hint: x('A grant never passes from Test to Live', 'Поручение никогда не переходит из тестовой среды в рабочую', 'Pilnvarojums nekad nepāriet no testa vides uz darba vidi') },
            { name: 'audience', label: x('Valid at', 'Действует в', 'Derīgs pakalpojumā'), readonly: true, code: true, value: airline.domain, hint: x('No other service accepts it', 'Ни один другой сервис его не принимает', 'Neviens cits pakalpojums to nepieņem') },
            {
              name: 'passing',
              label: t.passing,
              options: [['off', t.off], ['narrow', x('Allowed, narrower only', 'Разрешена, только с сужением', 'Atļauta, tikai sašaurinot')]],
              value: 'off',
              hint: x('Asked: allowed. Off unless you turn it on: then Atlas cannot hand the grant to a helper.', 'Запрошена. Выключена, пока вы не включите: тогда Atlas не может передать поручение помощнику.', 'Prasīta. Izslēgta, līdz ieslēdzat: tad Atlas nevar nodot pilnvarojumu palīgam.'),
            },
          ],
        },
      ],
      events: { 'passed-on': x('You allow passing on', 'Вы разрешили передачу', 'Jūs atļāvāt nodošanu'), 'policy-narrowed': x('The policy allows less', 'Политика разрешает меньше', 'Politika atļauj mazāk') },
    }),
    'policy-narrowed': () => ({
      title: x(`The policy of ${ORG.name} lowered the amount`, `Политика ${ORG.name} уменьшила сумму`, `${ORG.name} politika samazināja summu`),
      frame: air,
      lead: x(
        `Atlas asked for ${asked}. The policy allows it a standing grant of ${limit} at most, so ${limit} is what you can grant.`,
        `Atlas запросил ${asked}. Политика разрешает ему постоянное поручение не более чем на ${limit}, поэтому выдать можно ${limit}.`,
        `Atlas prasīja ${asked}. Politika tam atļauj pastāvīgu pilnvarojumu ne vairāk kā ${limit} apmērā, tāpēc piešķirt varat ${limit}.`,
      ),
      top: [flow(1)],
      blocks: [
        {
          kind: 'compare',
          caption: x('What Atlas asked and what can be granted', 'Что запросил Atlas и что можно выдать', 'Ko Atlas prasīja un ko var piešķirt'),
          cols: [x('Atlas asked', 'Atlas запросил', 'Atlas prasīja'), x('Can be granted', 'Можно выдать', 'Var piešķirt')],
          same: x('As asked', 'Как запрошено', 'Kā prasīts'),
          rows: [
            { term: x('Action', 'Действие', 'Darbība'), both: x(`Book flights at ${airline.name}`, `Бронировать рейсы в ${airline.name}`, `Rezervēt lidojumus pie ${airline.name}`) },
            { term: x('All bookings together', 'Все брони вместе', 'Visas rezervācijas kopā'), a: asked, b: limit, changed: true, why: x(`${POLICY.name}, version ${POLICY.published}`, `«${POLICY.name}», версия ${POLICY.published}`, `«${POLICY.name}», versija ${POLICY.published}`) },
            { term: x('One booking', 'Одна бронь', 'Viena rezervācija'), a: asked, b: limit, changed: true, why: x('Never more than the total', 'Никогда не больше общей суммы', 'Nekad vairāk par kopsummu') },
            { term: x('Number of bookings', 'Число броней', 'Rezervāciju skaits'), both: '2' },
            { term: t.term, both: x(`until ${until}`, `до ${until}`, `līdz ${until}`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Who set the policy', 'Кто задал политику', 'Kas noteica politiku'), x(`${ORG.name}, not ${airline.name} and not Atlas`, `${ORG.name}, а не ${airline.name} и не Atlas`, `${ORG.name}, nevis ${airline.name} un nevis Atlas`)],
            [x('A booking above the limit', 'Бронь выше лимита', 'Rezervācija virs limita'), x('Comes to you as a separate decision', 'Приходит к вам отдельным решением', 'Nonāk pie jums kā atsevišķs lēmums')],
          ],
        },
      ],
      acts: {
        continue: { text: x(`Continue with ${limit}`, `Продолжить с ${limit}`, `Turpināt ar ${limit}`), kind: 'primary' },
        deny: { text: t.refuse, kind: 'quiet' },
      },
    }),
    confirm: () => ({
      ...confirming([], [
        { link: w.link('grant', x('Grant', 'Выдать', 'Piešķirt'), 'primary'), says: x('Atlas books inside these limits without asking you. You can pause or revoke the grant at any moment.', 'Atlas бронирует в этих пределах, не спрашивая вас. Поручение можно приостановить или отозвать в любой момент.', 'Atlas rezervē šajās robežās, jums nejautājot. Pilnvarojumu var apturēt vai atsaukt jebkurā brīdī.') },
        { link: w.link('back', x('Change the limits', 'Изменить лимиты', 'Mainīt limitus')), says: x('Nothing is granted yet.', 'Пока ничего не выдано.', 'Pagaidām nekas nav piešķirts.') },
        { link: w.link('deny', t.refuse), says: x('Atlas keeps asking you about each booking.', 'Atlas продолжает спрашивать вас о каждой брони.', 'Atlas turpina jautāt jums par katru rezervāciju.') },
      ]),
      events: { 'not-sent': silence(locale) },
    }),
    // The grant may already be in force. No way out of this page says otherwise, and the refusing way ends whatever arrived.
    'grant-not-sent': () => ({
      ...confirming(unsent(locale, w.pair, false), [
        { link: w.link('grant', x('Send the grant again', 'Отправить снова', 'Nosūtīt vēlreiz'), 'primary'), says: x('The same grant is never recorded twice.', 'Одно и то же поручение дважды не записывается.', 'Viens un tas pats pilnvarojums divreiz netiek ierakstīts.') },
        { link: w.link('deny', x('Withdraw the grant', 'Отозвать поручение', 'Atsaukt pilnvarojumu')), says: x('If it arrived, it is taken back, and Atlas asks you about each booking.', 'Если оно дошло, оно будет снято, и Atlas будет спрашивать вас о каждой брони.', 'Ja tas nonāca, tas tiks atņemts, un Atlas jautās jums par katru rezervāciju.') },
        { link: w.link('connections', x('Check the connections', 'Проверить подключения', 'Pārbaudīt savienojumus')), says: x('The list shows whether the grant is in force.', 'Список показывает, действует ли поручение.', 'Saraksts rāda, vai pilnvarojums ir spēkā.') },
      ]),
      title: x('Is the grant in force?', 'Действует ли поручение?', 'Vai pilnvarojums ir spēkā?'),
      lead: x(
        `You sent a grant of up to ${limit} at ${airline.name}. Until an answer comes, Atlas may already be able to book under it.`,
        `Вы отправили поручение до ${limit} в ${airline.name}. Пока ответа нет, Atlas, возможно, уже может бронировать по нему.`,
        `Jūs nosūtījāt pilnvarojumu līdz ${limit} pie ${airline.name}. Kamēr atbildes nav, Atlas, iespējams, jau var rezervēt ar to.`,
      ),
    }),
    'grant-withdrawn': () => takenBack(air, { had: x(`The grant of up to ${limit}`, `Поручение до ${limit}`, `Pilnvarojums līdz ${limit}`), sent: '09:00', time: '09:02', who: airline.name, account: false, done: x('Nothing: no flight was booked or charged', 'Ничего: ни один рейс не забронирован и не оплачен', 'Nekas: neviens lidojums nav rezervēts vai apmaksāts') }),
    'air-denied': () =>
      no(
        air,
        airline,
        x(`Booking flights without asking you, up to ${asked} in total`, `Бронирование рейсов, не спрашивая вас, всего до ${asked}`, `Lidojumu rezervēšana, jums nejautājot, kopā līdz ${asked}`),
        x('Atlas asks you about each booking, one by one', 'Atlas спрашивает вас о каждой брони отдельно', 'Atlas jautā jums par katru rezervāciju atsevišķi'),
        undefined,
        '09:00',
      ),
    granted: () => ({
      title: x('The grant is in force', 'Поручение действует', 'Pilnvarojums ir spēkā'),
      frame: air,
      lead: x(
        `Atlas can book flights at ${airline.name} up to ${limit} in total, until ${until}.`,
        `Atlas может бронировать рейсы в ${airline.name} всего до ${limit}, до ${until}.`,
        `Atlas var rezervēt lidojumus pie ${airline.name} kopā līdz ${limit}, līdz ${until}.`,
      ),
      marks: [
        [x('Grant', 'Поручение', 'Pilnvarojums'), ring(x('In force', 'Действует', 'Spēkā'), 'lit')],
        [x('Left', 'Остаток', 'Atlikums'), x(`${limit} of ${limit}`, `${limit} из ${limit}`, `${limit} no ${limit}`)],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Where to revoke it', 'Где его отозвать', 'Kur to atsaukt'), x('Connections, then this grant, then "Revoke the grant"', '«Подключения», затем это поручение, затем «Отозвать поручение»', '«Savienojumi», tad šis pilnvarojums, tad «Atsaukt pilnvarojumu»')],
            [x('Where to pause it', 'Где его приостановить', 'Kur to apturēt'), x('On the same page. A pause can be lifted; a revocation cannot.', 'На той же странице. Паузу можно снять; отзыв — нельзя.', 'Tajā pašā lapā. Apturēšanu var atcelt; atsaukšanu nevar.')],
            [x('What you will see', 'Что вы будете видеть', 'Ko jūs redzēsiet'), x('Every booking under the grant, with its receipt', 'Каждую бронь по поручению, с её квитанцией', 'Katru rezervāciju ar šo pilnvarojumu, ar tās kvīti')],
          ],
        },
      ],
      acts: {
        open: { text: x('Open the grant', 'Открыть поручение', 'Atvērt pilnvarojumu'), kind: 'primary' },
        connections: { text: t.connections, kind: 'quiet' },
      },
    }),
  };
  return states[state]?.();
};

const grant: AppBuild = (state, locale, w) => {
  const { x, eur, day, first, t, until } = kit(locale);
  const limit = eur(airline.limit);
  const left = eur(LEFT);
  const org: Frame = { org: ORG.name, env: 'test', user: STAFF.admin };
  // The same end of the term where a sentence needs "on" and not "until".
  const last = x(until, until, '2027. gada 28. februārī, 23:59 EET');
  const air = x(`Flights at ${airline.name}`, `Рейсы в ${airline.name}`, `Lidojumi pie ${airline.name}`);

  // K03: one right, three values side by side. Each value carries its source and its age, so a narrow screen repeats them with the value.
  type Value = 'yes' | 'no' | 'unknown' | 'person';
  const mine = x('your decision of 3 Nov 2026', 'ваше решение от 3 ноября 2026', 'jūsu lēmums, 2026. gada 3. novembris');
  const fresh = x('Quay Forum, read 14:10 EET', 'Quay Forum, прочитано в 14:10 EET', 'Quay Forum, nolasīts 14:10 EET');
  const later = x('Quay Forum, read 14:12 EET', 'Quay Forum, прочитано в 14:12 EET', 'Quay Forum, nolasīts 14:12 EET');
  const old = x('Quay Forum, read 13:23 EET, 47 minutes ago', 'Quay Forum, прочитано в 13:23 EET, 47 минут назад', 'Quay Forum, nolasīts 13:23 EET, pirms 47 minūtēm');
  const mineOf = (yes: boolean, source = mine): Cell => ({ text: yes ? t.granted : t.notGranted, note: source });
  const there = (value: Value, source = fresh): Cell =>
    value === 'unknown'
      ? ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open', source)
      : { text: { yes: x('Allowed', 'Разрешено', 'Atļauts'), no: x('Not allowed', 'Не разрешено', 'Nav atļauts'), person: x('Only with a person', 'Только с человеком', 'Tikai ar cilvēku') }[value], note: source };
  const can = (why: string): Cell => ring(x('Can', 'Может', 'Var'), 'lit', why);
  const cannot = (why: string): Cell => ring(x('Cannot', 'Не может', 'Nevar'), 'over', why);
  const waits = (why: string): Cell => ring(x('Waits', 'Ждёт', 'Gaida'), 'open', why);
  const both = x('granted and allowed', 'выдано и разрешено', 'piešķirts un atļauts');
  const notYours = x('not granted by you', 'вы этого не выдавали', 'jūs to nepiešķīrāt');
  const notTheirs = x('the forum does not allow it', 'форум этого не разрешает', 'forums to neatļauj');
  const three = (caption: string, who: string, rows: [string, Cell, Cell, Cell][], giver = x('You granted', 'Вы выдали', 'Jūs piešķīrāt'), allows = x('Quay Forum allows now', 'Quay Forum разрешает сейчас', 'Quay Forum pašlaik atļauj')): Block => ({
    kind: 'table',
    caption,
    head: [t.right, giver, allows, x(`${who} can do now`, `${who} может сейчас`, `${who} pašlaik var`)],
    rows: rows.map((cells) => ({ cells })),
  });
  const caption = x('3 rights of Atlas at Quay Forum, three values each', '3 права Atlas на Quay Forum, по три значения', '3 Atlas tiesības Quay Forum, katrai trīs vērtības');
  // The same three rights in each state of the comparison.
  const forum = (draft: Value, publish: Value, source = fresh): Block =>
    three(caption, agent.name, [
      [t.read, mineOf(true), there('yes', source), can(both)],
      [t.draft, mineOf(true), there(draft, source), draft === 'yes' ? can(both) : cannot(notTheirs)],
      [t.publish, mineOf(false), there(publish, source), cannot(notYours)],
    ]);
  // An answer older than its limit says what was allowed and when. It never says that Atlas can.
  const aged = (): Block =>
    three(
      caption,
      agent.name,
      [
        [t.read, mineOf(true), there('yes', old), ring(x('Could at 13:23 EET', 'Мог в 13:23 EET', 'Varēja 13:23 EET'), 'open', x('the forum itself decides each read', 'каждое чтение решает сам форум', 'par katru lasīšanu lemj pats forums'))],
        [t.draft, mineOf(true), there('yes', old), waits(x('a write needs a fresh answer', 'для записи нужен свежий ответ', 'rakstīšanai vajadzīga svaiga atbilde'))],
        [t.publish, mineOf(false), there('person', old), cannot(notYours)],
      ],
      undefined,
      x('Quay Forum allowed at 13:23 EET', 'Quay Forum разрешал в 13:23 EET', 'Quay Forum atļāva 13:23 EET'),
    );
  const rule = (): Block => ({
    kind: 'facts',
    rows: [
      [x('What is in effect', 'Что действует', 'Kas ir spēkā'), x('Only what you granted and the forum allows, both at once', 'Только то, что вы выдали и что разрешает форум, одновременно', 'Tikai tas, ko jūs piešķīrāt un ko forums atļauj, abi vienlaikus')],
      [x('An answer of the forum is fresh for', 'Ответ форума считается свежим', 'Foruma atbilde ir svaiga'), x('15 minutes', '15 минут', '15 minūtes')],
      [t.widen, t.widenSaid],
    ],
  });
  const crumbForum = x('Atlas at Quay Forum', 'Atlas на Quay Forum', 'Atlas Quay Forum');
  const stateOf = (cell: Cell, read: string): [string, Cell][] => [
    [t.state, cell],
    [x('Read from the forum', 'Прочитано с форума', 'Nolasīts no foruma'), read],
  ];
  const role = x('The forum gave member-42 the role "Author".', 'Форум выдал member-42 роль «Автор».', 'Forums piešķīra member-42 lomu «Autors».');
  const acts = {
    stop: { text: t.stop, kind: 'ink' as const },
    refresh: (kind: Link['kind'] = 'quiet') => ({ text: x('Read the forum again', 'Перечитать форум', 'Nolasīt forumu vēlreiz'), kind }),
    review: (kind: Link['kind'] = 'quiet') => ({ text: x('Ask the forum about the role', 'Спросить форум о роли', 'Lūgt forumu pārskatīt lomu'), kind }),
    narrow: (kind: Link['kind'] = 'quiet') => ({ text: x('Narrow my grant to reading', 'Сузить поручение до чтения', 'Sašaurināt līdz lasīšanai'), kind }),
  };

  // The flights grant at Linnet Air: its limits, line by line.
  const terms = (stateCell: Cell, used = SPENT): Rows => [
    [t.state, stateCell],
    [t.service, [airline.name, mono(airline.domain)]],
    [t.agent, [agent.name, { text: '', note: `${t.as} ${airline.link}` }]],
    [x('Allowed', 'Разрешено', 'Atļauts'), x('Book a flight for one passenger: you', 'Бронировать рейс для одного пассажира: вас', 'Rezervēt lidojumu vienam pasažierim: jums')],
    [x('Bookings', 'Броней', 'Rezervāciju skaits'), used === SPENT ? x('1 of 2 made', 'Сделана 1 из 2', 'Veikta 1 no 2') : x('2 of 2 made', 'Сделаны 2 из 2', 'Veiktas 2 no 2')],
    [t.term, x(`until ${until}`, `до ${until}`, `līdz ${until}`)],
    [x('Device', 'Устройство', 'Ierīce'), x('Laptop only', 'Только «Ноутбук»', 'Tikai «Klēpjdators»')],
    [t.environment, t.test],
    [t.passing, t.off],
  ];
  const budget = (used: number, note?: string): Block => ({
    kind: 'meter',
    caption: x(`Budget of the grant, until ${until}`, `Бюджет поручения, до ${until}`, `Pilnvarojuma budžets, līdz ${until}`),
    head: t.meterHead,
    rows: [
      {
        name: x('Spent under this grant', 'Потрачено по поручению', 'Iztērēts ar šo pilnvarojumu'),
        value: eur(used),
        limit,
        share: used / airline.limit,
        basis: x('Receipts of the bookings', 'Квитанции броней', 'Rezervāciju kvītis'),
        note: note ?? x(`${eur(airline.limit - used)} left`, `осталось ${eur(airline.limit - used)}`, `atlikums ${eur(airline.limit - used)}`),
      },
    ],
  });
  const past = (more: [string, string, string][] = []): Block => ({
    kind: 'history',
    items: [
      ...more.map(([time, who, what]) => ({ time, who, what })),
      { time: day('10:15'), who: agent.name, what: x(`Booked a flight for ${eur(SPENT)}.`, `Забронировал рейс за ${eur(SPENT)}.`, `Rezervēja lidojumu par ${eur(SPENT)}.`) },
      { time: day('09:00'), who: PEOPLE.owner, what: x(`Granted it: up to ${limit}, until ${until}.`, `Выдал поручение: до ${limit}, до ${until}.`, `Piešķīra pilnvarojumu: līdz ${limit}, līdz ${until}.`) },
    ],
  });
  const revoke = { text: t.revoke, kind: 'ink' as const };

  // Courier of the organization at Quay Forum.
  const courier = x('Courier at Quay Forum', 'Courier на Quay Forum', 'Courier Quay Forum');
  const scope = (): Rows => [
    [t.agent, [COURIER.name, { text: '', note: x(`owned by ${ORG.name}`, `принадлежит ${ORG.name}`, `pieder ${ORG.name}`) }]],
    [x('Known at Quay Forum as', 'На Quay Forum известен как', 'Quay Forum pazīst kā'), mono(COURIER.subject)],
    [x('Project', 'Проект', 'Projekts'), x('Section Announcements, and no other section', 'Раздел Announcements и никакой другой', 'Sadaļa Announcements un neviena cita')],
    [t.environment, [t.test, { text: '', note: x('it does not apply in Live', 'в рабочей среде оно не действует', 'darba vidē tas nav spēkā') }]],
  ];

  // Who may end what an agent of the organization holds: the pages that offer no stop of their own name the role.
  const ender: Rows[number] = [x('Who can end it', 'Кто может прекратить', 'Kas var izbeigt'), x(`An owner or an administrator of ${ORG.name}`, `Владелец или администратор ${ORG.name}`, `${ORG.name} īpašnieks vai administrators`)];
  const byOrg = x('decision of the organization', 'решение организации', 'organizācijas lēmums');
  // What the curator had delegated closed when the account of the curator was deactivated.
  const closed = ring(x('Closed', 'Закрыто', 'Slēgts'), 'over', x(`delegated by ${STAFF.developer} until 13:23 EET`, `делегировал ${STAFF.developer} до 13:23 EET`, `deleģēja ${STAFF.developer} līdz 13:23 EET`));
  const suspended = ring(x('Suspended', 'Приостановлено', 'Apturēts'), 'alert', x('no curator answers for it', 'за него не отвечает куратор', 'par to neatbild kurators'));

  const states: Record<string, () => AppSpec> = {
    'mail-read-only': () => ({
      title: x('Courier reads the mailbox and cannot send', 'Courier читает почтовый ящик и не может отправлять', 'Courier lasa pastkasti un nevar sūtīt'),
      crumb: COURIER.name,
      frame: org,
      lead: x(
        `Courier may read one mailbox of ${ORG.name}, under a grant of its own.`,
        `Courier может читать один почтовый ящик ${ORG.name} по отдельному поручению.`,
        `Courier drīkst lasīt vienu ${ORG.name} pastkasti ar atsevišķu pilnvarojumu.`,
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('Rights on the mailbox', 'Права на почтовый ящик', 'Tiesības uz pastkasti'),
          items: [
            { name: x('Read messages', 'Читать письма', 'Lasīt vēstules'), said: x('Granted by the organization', 'Выдано организацией', 'Piešķīrusi organizācija') },
            { name: x('Send messages', 'Отправлять письма', 'Sūtīt vēstules'), said: x('Not granted: refused before any write', 'Не выдано: отказ до любой записи', 'Nav piešķirts: atteikums pirms jebkādas rakstīšanas'), refused: true },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Mailbox', 'Почтовый ящик', 'Pastkaste'), mono(`announcements@${ORG.domain}`)],
            [x('Granted by', 'Кто выдал', 'Kas piešķīra'), [STAFF.developer, x('2 Dec 2026', '2 декабря 2026', '2026. gada 2. decembrī')]],
            [t.term, x('Until 31 Mar 2027, 23:59 EET', 'До 31 марта 2027, 23:59 EET', 'Līdz 2027. gada 31. martam, 23:59 EET')],
            [x('The last refused send', 'Последняя отклонённая отправка', 'Pēdējā noraidītā sūtīšana'), [day('11:20'), x('nothing was saved as a draft and nothing left the mailbox', 'ничего не сохранено в черновики, ничего не ушло из ящика', 'nekas nav saglabāts melnrakstos, nekas nav izsūtīts')]],
            [t.environment, t.test],
            ender,
          ],
        },
      ],
      acts: { project: { text: x('Open the Quay Forum grant', 'К поручению Quay Forum', 'Uz Quay Forum pilnvarojumu'), kind: 'quiet' }, agents: { text: x('Agents of the organization', 'Агенты организации', 'Organizācijas aģenti'), kind: 'plain' } },
    }),
    'draft-no-publish': () => ({
      title: x('Atlas drafts and cannot publish', 'Atlas пишет черновики и не может публиковать', 'Atlas raksta melnrakstus un nevar publicēt'),
      crumb: crumbForum,
      lead: x(
        'At Quay Forum Atlas reads threads and writes drafts as member-42. The forum refuses a post before it exists.',
        'На Quay Forum Atlas читает темы и пишет черновики как member-42. В публикации форум отказывает до появления сообщения.',
        'Quay Forum Atlas lasa tēmas un raksta melnrakstus kā member-42. Publicēšanu forums atsaka, pirms ieraksts rodas.',
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('Rights at Quay Forum', 'Права на Quay Forum', 'Tiesības Quay Forum'),
          items: [
            { name: t.read, said: t.revoked },
            { name: t.draft, said: t.revoked },
            { name: t.publish, said: x('Not granted: each post needs your approval', 'Не выдано: каждое сообщение требует вашего одобрения', 'Nav piešķirts: katram ierakstam vajadzīgs jūsu apstiprinājums'), refused: true },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Decided', 'Решено', 'Izlemts'), [PEOPLE.owner, first('14:15')]],
            [x('The last draft', 'Последний черновик', 'Pēdējais melnraksts'), day('13:23')],
            [x('Attempts to publish', 'Попытки публикации', 'Publicēšanas mēģinājumi'), x('None', 'Нет', 'Nav')],
            [t.widen, t.widenSaid],
          ],
        },
      ],
      acts: {
        compare: { text: x('Compare with the forum', 'Сравнить с форумом', 'Salīdzināt ar forumu'), kind: 'primary' },
        revoke: acts.stop,
        connections: { text: t.connections, kind: 'plain' },
      },
    }),
    'hotel-limits': () => ({
      title: x('The limit holds, the cancellation does not', 'Лимит соблюдён, условие отмены — нет', 'Limits ir spēkā, atcelšanas nosacījums nav'),
      crumb: x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas Hotel Linden'),
      lead: x(
        `Hotel Linden still offers the room for ${eur(29900)}, inside your limit of ${eur(HOTEL_LIMIT)}. Free cancellation is gone, so the booking waits for you.`,
        `Hotel Linden по-прежнему предлагает номер за ${eur(29900)}, в пределах вашего лимита ${eur(HOTEL_LIMIT)}. Бесплатной отмены больше нет, поэтому бронь ждёт вас.`,
        `Hotel Linden joprojām piedāvā numuru par ${eur(29900)}, jūsu limita ${eur(HOTEL_LIMIT)} robežās. Bezmaksas atcelšanas vairs nav, tāpēc rezervācija gaida jūs.`,
      ),
      marks: [
        [x('Automatic booking', 'Автоматическая бронь', 'Automātiska rezervācija'), ring(x('Blocked', 'Заблокирована', 'Bloķēta'), 'alert')],
        [x('Waits for', 'Ждёт', 'Gaida'), x('Your decision', 'Вашего решения', 'Jūsu lēmumu')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('2 limits of the grant and 2 offers', '2 ограничения поручения и 2 предложения', '2 pilnvarojuma ierobežojumi un 2 piedāvājumi'),
          head: [x('Offer', 'Предложение', 'Piedāvājums'), x(`Up to ${eur(HOTEL_LIMIT)}`, `До ${eur(HOTEL_LIMIT)}`, `Līdz ${eur(HOTEL_LIMIT)}`), x('Free cancellation', 'Бесплатная отмена', 'Bezmaksas atcelšana'), x('Automatic booking', 'Автоматическая бронь', 'Automātiska rezervācija')],
          rows: [
            { cells: [x(`${eur(29900)}, the offer now`, `${eur(29900)}, текущее предложение`, `${eur(29900)}, pašreizējais piedāvājums`), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), ring(x('Fails', 'Не соблюдено', 'Nav spēkā'), 'alert'), ring(x('Blocked', 'Заблокирована', 'Bloķēta'), 'alert')] },
            { cells: [x(`${eur(30100)}, with free cancellation`, `${eur(30100)}, с бесплатной отменой`, `${eur(30100)}, ar bezmaksas atcelšanu`), ring(x('Fails', 'Не соблюдено', 'Nav spēkā'), 'alert'), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), ring(x('Blocked', 'Заблокирована', 'Bloķēta'), 'alert')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Rule of the grant', 'Правило поручения', 'Pilnvarojuma noteikums'), x('Both limits must hold. One that holds does not make up for one that fails.', 'Должны соблюдаться оба ограничения. Соблюдённое не компенсирует нарушенное.', 'Jābūt spēkā abiem ierobežojumiem. Viens izpildītais neaizstāj neizpildīto.')],
            [x('Offer read', 'Предложение прочитано', 'Piedāvājums nolasīts'), day('14:07')],
            [x('Charged or held so far', 'Списано или удержано', 'Līdz šim iekasēts vai rezervēts'), t.nothing],
            [t.granted, [PEOPLE.owner, day('14:07')]],
            [t.term, t.hotelTerm],
          ],
        },
      ],
      acts: {
        'review-terms': { text: x(`Decide on ${eur(29900)}`, `Решить по ${eur(29900)}`, `Lemt par ${eur(29900)}`), kind: 'primary' },
        revoke: acts.stop,
      },
    }),
    'hotel-booked': () => ({
      title: x('Atlas searches and books at Hotel Linden', 'Atlas ищет и бронирует в Hotel Linden', 'Atlas meklē un rezervē Hotel Linden'),
      crumb: x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas Hotel Linden'),
      lead: x(
        `Atlas acts there as ${SITES.hotel.link}. It books alone only with free cancellation: ${t.oneStay}. Anything else comes to you.`,
        `Atlas действует там как ${SITES.hotel.link}. Сам он бронирует только с бесплатной отменой: ${t.oneStay}. Остальное приходит к вам.`,
        `Atlas tur rīkojas kā ${SITES.hotel.link}. Pats tas rezervē tikai ar bezmaksas atcelšanu: ${t.oneStay}. Pārējais nonāk pie jums.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, ring(t.active, 'lit')],
            [x('Used', 'Использовано', 'Izmantots'), [t.nothing, x(`The stay of ${eur(29900)} at 14:08 EET was your own one-time decision`, `Проживание за ${eur(29900)} в 14:08 EET — ваше отдельное разовое решение`, `Uzturēšanās par ${eur(29900)} 14:08 EET bija jūsu atsevišķs vienreizējs lēmums`)]],
            [x('Left', 'Осталось', 'Atlicis'), `${t.oneStay[0]!.toUpperCase()}${t.oneStay.slice(1)}`],
            [t.granted, [PEOPLE.owner, day('14:07')]],
            [t.term, t.hotelTerm],
            [t.environment, t.test],
          ],
        },
      ],
      acts: { revoke: acts.stop, connections: { text: t.connections, kind: 'plain' } },
    }),
    'shop-limits': () => ({
      title: x('Atlas orders at Paper Lantern', 'Atlas заказывает в Paper Lantern', 'Atlas pasūta pie Paper Lantern'),
      crumb: x('Atlas at Paper Lantern', 'Atlas в Paper Lantern', 'Atlas pie Paper Lantern'),
      lead: x(
        `Atlas browses and orders as ${SITES.shop.link}, up to ${eur(SHOP_LIMIT)} in total. A dearer order comes to you.`,
        `Atlas смотрит товары и заказывает как ${SITES.shop.link}, всего до ${eur(SHOP_LIMIT)}. Более дорогой заказ приходит к вам.`,
        `Atlas pārlūko un pasūta kā ${SITES.shop.link}, kopā līdz ${eur(SHOP_LIMIT)}. Dārgāks pasūtījums nonāk pie jums.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, ring(t.active, 'lit')],
            [x('Spent', 'Потрачено', 'Iztērēts'), [eur(SHOP_SPENT), x('one order, 27 Dec 2026, 16:05 EET', 'один заказ, 27 декабря 2026, 16:05 EET', 'viens pasūtījums, 2026. gada 27. decembrī, 16:05 EET')]],
            [x('Left', 'Остаток', 'Atlikums'), eur(SHOP_LIMIT - SHOP_SPENT)],
            [x('Not counted here', 'Здесь не учтено', 'Šeit nav ieskaitīts'), x(`The guidebook, ${eur(1850)}, 29 Dec 2026, 14:05 EET: you agreed to it with the trip`, `Путеводитель, ${eur(1850)}, 29 декабря 2026, 14:05 EET: вы согласились на него вместе с поездкой`, `Ceļvedis, ${eur(1850)}, 2026. gada 29. decembrī, 14:05 EET: jūs tam piekritāt kopā ar ceļojumu`)],
            [t.term, x('Until 5 Jan 2027, 14:10 EET', 'До 5 января 2027, 14:10 EET', 'Līdz 2027. gada 5. janvārim, 14:10 EET')],
            [x('Decided', 'Решено', 'Izlemts'), [PEOPLE.owner, x('20 Dec 2026', '20 декабря 2026', '2026. gada 20. decembrī')]],
            [t.environment, t.test],
          ],
        },
      ],
      acts: { revoke: acts.stop, connections: { text: t.connections, kind: 'plain' } },
    }),
    'forum-shop-limits': () => ({
      title: x(`Atlas orders at ${FORUM_SHOP.name}`, `Atlas заказывает в ${FORUM_SHOP.name}`, `Atlas pasūta pie ${FORUM_SHOP.name}`),
      crumb: x(`Atlas at ${FORUM_SHOP.name}`, `Atlas в ${FORUM_SHOP.name}`, `Atlas pie ${FORUM_SHOP.name}`),
      lead: x(
        `Orders up to ${eur(SHOP_LIMIT)} in total, as ${FORUM_SHOP.link}. The shop asks you to confirm the first one.`,
        `Заказы всего до ${eur(SHOP_LIMIT)}, как ${FORUM_SHOP.link}. Первый заказ магазин просит вас подтвердить.`,
        `Pasūtījumi kopā līdz ${eur(SHOP_LIMIT)}, kā ${FORUM_SHOP.link}. Pirmo pasūtījumu veikals lūdz jums apstiprināt.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.state, ring(t.active, 'lit')],
            [x('Decided', 'Решено', 'Izlemts'), [PEOPLE.owner, day('13:23')]],
            [x('Left', 'Остаток', 'Atlikums'), [eur(SHOP_LIMIT), x(`${eur(SHOP_LIMIT - FIRST_ORDER)} after the first order, 29 Dec 2026, 14:12 EET`, `${eur(SHOP_LIMIT - FIRST_ORDER)} после первого заказа, 29 декабря 2026, 14:12 EET`, `${eur(SHOP_LIMIT - FIRST_ORDER)} pēc pirmā pasūtījuma, 2026. gada 29. decembrī, 14:12 EET`)]],
            [t.term, t.revoked],
            [t.environment, t.test],
            [x('Rights at the forum', 'Права на форуме', 'Tiesības forumā'), x('A separate grant: read, write drafts', 'Отдельное поручение: чтение, черновики', 'Atsevišķs pilnvarojums: lasīt, rakstīt melnrakstus')],
          ],
        },
      ],
      acts: { revoke: acts.stop, connections: { text: t.connections, kind: 'plain' } },
    }),
    'project-scope': () => ({
      title: x('Courier works in one section, in Test', 'Courier работает в одном разделе, в тестовой среде', 'Courier strādā vienā sadaļā, testa vidē'),
      crumb: courier,
      frame: org,
      lead: x(
        `The grant of ${ORG.name} covers the section Announcements of Quay Forum in Test, and nothing else there.`,
        `Поручение ${ORG.name} охватывает раздел Announcements на Quay Forum в тестовой среде и ничего больше там.`,
        `${ORG.name} pilnvarojums aptver Quay Forum sadaļu Announcements testa vidē un neko citu tur.`,
      ),
      blocks: [
        { kind: 'facts', rows: [...scope(), [x('In effect', 'Действует', 'Spēkā'), x('Only while a curator answers for Courier. Drafts also need two approvals.', 'Только пока за Courier отвечает куратор. Для черновиков нужны также два одобрения.', 'Tikai kamēr par Courier atbild kurators. Melnrakstiem vajag arī divus apstiprinājumus.')], [x('Elsewhere', 'В других местах', 'Citur'), x(`Books flights at ${airline.name}, under a grant of its own`, `Бронирует рейсы в ${airline.name} по отдельному поручению`, `Rezervē lidojumus pie ${airline.name} ar atsevišķu pilnvarojumu`)]] },
        {
          kind: 'table',
          caption: x('2 roles of Courier in the section', '2 роли Courier в разделе', '2 Courier lomas sadaļā'),
          head: [x('Role', 'Роль', 'Loma'), x('Allows', 'Разрешает', 'Atļauj'), x('Outside Announcements', 'За пределами Announcements', 'Ārpus Announcements'), x('Decided by', 'Кто решил', 'Kas lēma')],
          rows: [
            { cells: [x('Archive reader', 'Читатель архива', 'Arhīva lasītājs'), x('Read the archive', 'Читать архив', 'Lasīt arhīvu'), ring(x('Refused', 'Отказ', 'Atteikts'), 'over'), x('One person, its curator', 'Один человек, куратор', 'Viens cilvēks, kurators')] },
            { cells: [x('Draft writer', 'Автор черновиков', 'Melnrakstu autors'), x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'), ring(x('Refused', 'Отказ', 'Atteikts'), 'over'), x(`Two people: its curator and ${STAFF.owner}`, `Два человека: куратор и ${STAFF.owner}`, `Divi cilvēki: kurators un ${STAFF.owner}`)] },
          ],
        },
      ],
      acts: {
        mail: { text: x('The mailbox grant of Courier', 'Почтовое поручение Courier', 'Courier pasta pilnvarojums'), kind: 'quiet' },
        roles: { text: x('See who may decide', 'Кто может решать', 'Kas organizācijā drīkst lemt'), kind: 'quiet' },
        stop: { text: x('End the role', 'Прекратить роль', 'Izbeigt lomu'), kind: 'ink' },
        agents: { text: x('Agents of the organization', 'Агенты организации', 'Organizācijas aģenti'), kind: 'plain' },
      },
      events: { 'curator-left': x('The curator was deactivated', 'Куратор Courier отключён', 'Courier kurators deaktivizēts') },
    }),
    aligned: () => ({
      title: x('Nothing is wider than your grant', 'Ничто не шире вашего поручения', 'Nekas nav plašāks par pilnvarojumu'),
      crumb: crumbForum,
      lead: x(
        'Atlas reads and writes drafts at Quay Forum, as you granted. It cannot publish.',
        'Atlas читает и пишет черновики на Quay Forum, как вы разрешили. Публиковать он не может.',
        'Atlas lasa un raksta melnrakstus Quay Forum, kā jūs atļāvāt. Publicēt tas nevar.',
      ),
      marks: stateOf(ring(x('Aligned', 'Совпадает', 'Sakrīt'), 'held'), '14:10 EET'),
      blocks: [forum('yes', 'person'), rule()],
      acts: { revoke: acts.stop, connections: { text: t.connections, kind: 'plain' } },
      events: {
        'site-broader': x('The forum widened the role', 'Форум расширил роль', 'Forums paplašināja lomu'),
        'site-narrower': x('The forum took the draft right', 'Форум забрал право на черновики', 'Forums atņēma melnrakstu tiesības'),
        aged: x('15 minutes passed', 'Прошло 15 минут', 'Pagāja 15 minūtes'),
      },
    }),
    'site-broader': () => ({
      title: x('Quay Forum allows more than you granted', 'Quay Forum разрешает больше, чем вы выдали', 'Quay Forum atļauj vairāk, nekā jūs piešķīrāt'),
      crumb: crumbForum,
      lead: x(
        `${role} That role may publish. It does not widen your grant: Atlas still cannot publish.`,
        `${role} Эта роль может публиковать. Ваше поручение она не расширяет: публиковать Atlas по-прежнему не может.`,
        `${role} Šī loma drīkst publicēt. Jūsu pilnvarojumu tā nepaplašina: publicēt Atlas joprojām nevar.`,
      ),
      marks: stateOf(ring(x('The site allows more', 'Сайт разрешает больше', 'Vietne atļauj vairāk'), 'open'), '14:12 EET'),
      blocks: [forum('yes', 'yes', later), rule()],
      acts: { 'request-review': acts.review('primary'), revoke: acts.stop },
    }),
    'site-narrower': () => ({
      title: x('Quay Forum allows less than you granted', 'Quay Forum разрешает меньше, чем вы выдали', 'Quay Forum atļauj mazāk, nekā jūs piešķīrāt'),
      crumb: crumbForum,
      lead: x(
        'The forum no longer lets member-42 write drafts. The narrower value applies at once: Atlas can only read, though your grant still says read and draft.',
        'Форум больше не разрешает member-42 писать черновики. Более узкое значение действует сразу: Atlas может только читать, хотя в вашем поручении ещё значатся чтение и черновики.',
        'Forums vairs neļauj member-42 rakstīt melnrakstus. Šaurākā vērtība stājas spēkā uzreiz: Atlas var tikai lasīt, lai gan jūsu pilnvarojumā joprojām ir lasīšana un melnraksti.',
      ),
      marks: stateOf(ring(x('The site allows less', 'Сайт разрешает меньше', 'Vietne atļauj mazāk'), 'open'), '14:12 EET'),
      blocks: [forum('no', 'person', later), rule()],
      acts: { narrow: acts.narrow(), 'request-review': acts.review('primary'), revoke: acts.stop },
    }),
    diverged: () => ({
      title: x('Your grant and Quay Forum disagree', 'Ваше поручение и Quay Forum расходятся', 'Jūsu pilnvarojums un Quay Forum atšķiras'),
      crumb: crumbForum,
      lead: x(
        'You granted reading and drafts. The forum now allows reading and publishing. Only what both allow is in effect: reading.',
        'Вы выдали чтение и черновики. Форум теперь разрешает чтение и публикацию. Действует только то, что разрешают обе стороны: чтение.',
        'Jūs piešķīrāt lasīšanu un melnrakstus. Forums tagad atļauj lasīšanu un publicēšanu. Spēkā ir tikai tas, ko atļauj abi: lasīšana.',
      ),
      marks: stateOf(ring(x('Diverged', 'Расхождение', 'Atšķiras'), 'alert'), '14:10 EET'),
      blocks: [forum('no', 'yes'), rule()],
      acts: { narrow: acts.narrow('primary'), 'request-review': acts.review(), revoke: acts.stop },
    }),
    'narrow-confirm': () => ({
      title: x('Your grant and Quay Forum disagree', 'Ваше поручение и Quay Forum расходятся', 'Jūsu pilnvarojums un Quay Forum atšķiras'),
      crumb: crumbForum,
      // What stands behind the question is true of the version that was open and of the one that came after it.
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('You granted', 'Вы выдали', 'Jūs piešķīrāt'), x('Reading and drafts', 'Чтение и черновики', 'Lasīšana un melnraksti')],
            [x('Drafts at Quay Forum', 'Черновики на Quay Forum', 'Melnraksti Quay Forum'), x('Not allowed by the forum', 'Форум не разрешает', 'Forums neatļauj')],
            [x('In effect', 'Действует', 'Spēkā'), ring(x('Reading', 'Чтение', 'Lasīšana'), 'lit')],
          ],
        },
      ],
      dialog: {
        title: x('Narrow your grant to reading?', 'Сузить поручение до чтения?', 'Sašaurināt pilnvarojumu līdz lasīšanai?'),
        text: x(
          'You cannot give the draft right back from here: Atlas would have to ask again.',
          'Вернуть право на черновики отсюда нельзя: Atlas должен будет запросить его снова.',
          'Melnrakstu tiesības no šejienes atdot nevar: Atlas tās būtu jāprasa vēlreiz.',
        ),
        ends: [
          [t.draft, x('Removed from your grant', 'Убирается из поручения', 'Tiek izņemts no pilnvarojuma')],
          [t.read, x('Stays', 'Остаётся', 'Paliek')],
          [x('Drafts already made', 'Уже готовые черновики', 'Jau sagatavotie melnraksti'), x('Stay at Quay Forum', 'Остаются на Quay Forum', 'Paliek Quay Forum')],
        ],
      },
      acts: {
        confirm: { text: x('Narrow to reading', 'Сузить до чтения', 'Sašaurināt līdz lasīšanai'), kind: 'ink', says: x('A new revision of your grant is recorded.', 'Записывается новая версия поручения.', 'Tiek ierakstīta jauna pilnvarojuma versija.') },
        cancel: { text: x('Keep the grant', 'Оставить поручение', 'Paturēt pilnvarojumu'), says: x('Nothing changes.', 'Ничего не меняется.', 'Nekas nemainās.'), focus: true },
      },
      events: { 'not-sent': silence(locale), changed: x('The rights changed meanwhile', 'Права тем временем изменились', 'Tiesības pa to laiku mainījās') },
    }),
    // Whether the narrowing was recorded is not known: the draft right may be gone already, and the page says so.
    'narrow-not-sent': () => ({
      title: x('Is your grant narrowed?', 'Сужено ли поручение?', 'Vai pilnvarojums ir sašaurināts?'),
      crumb: crumbForum,
      lead: x('You asked to keep only reading. Until an answer comes, the draft right may still be in your grant, or already gone.', 'Вы попросили оставить только чтение. Пока ответа нет, право на черновики может ещё быть в поручении, а может уже нет.', 'Jūs lūdzāt atstāt tikai lasīšanu. Kamēr atbildes nav, melnrakstu tiesības var vēl būt pilnvarojumā vai jau būt izņemtas.'),
      top: unsent(locale, w.pair, false),
      blocks: [{ kind: 'facts', rows: [[x('In effect either way', 'Действует в любом случае', 'Spēkā jebkurā gadījumā'), ring(x('Reading', 'Чтение', 'Lasīšana'), 'lit', x('the forum does not allow drafts', 'форум не разрешает черновики', 'forums melnrakstus neatļauj'))]] }],
      acts: {
        confirm: { text: x('Send it again', 'Отправить снова', 'Nosūtīt vēlreiz'), kind: 'primary' },
        back: { text: x('Open the comparison', 'Открыть сравнение', 'Atvērt salīdzinājumu'), kind: 'quiet' },
      },
    }),
    orphaned: () => ({
      title: x('Courier has no curator', 'У Courier нет куратора', 'Courier nav kuratora'),
      crumb: courier,
      frame: org,
      lead: x(
        'The account of its curator was deactivated on 29 Dec 2026 at 13:23 EET. Until someone accepts Courier, it only reads: writing and booking are suspended.',
        'Учётная запись его куратора отключена 29 декабря 2026 в 13:23 EET. Пока кто-нибудь не примет Courier, он только читает: запись и бронирование приостановлены.',
        'Tā kuratora konts tika deaktivizēts 2026. gada 29. decembrī plkst. 13:23 EET. Kamēr kāds nepieņem Courier, tas tikai lasa: rakstīšana un rezervēšana ir apturēta.',
      ),
      marks: [
        [t.state, ring(x('No curator', 'Нет куратора', 'Nav kuratora'), 'alert')],
        [x('Since', 'С', 'Kopš'), day('13:23')],
      ],
      blocks: [
        three(
          x('3 rights of Courier, three values each', '3 права Courier, по три значения', '3 Courier tiesības, katrai trīs vērtības'),
          COURIER.name,
          [
            [x('Read the archive at Quay Forum', 'Читать архив Quay Forum', 'Lasīt Quay Forum arhīvu'), mineOf(true, byOrg), there('yes', x('Quay Forum, read 13:23 EET', 'Quay Forum, прочитано в 13:23 EET', 'Quay Forum, nolasīts 13:23 EET')), can(both)],
            [x('Write drafts in Announcements', 'Писать черновики в Announcements', 'Rakstīt melnrakstus sadaļā Announcements'), closed, there('yes', x('Quay Forum, read 13:23 EET', 'Quay Forum, прочитано в 13:23 EET', 'Quay Forum, nolasīts 13:23 EET')), suspended],
            [x(`Book flights at ${airline.name}`, `Бронировать рейсы в ${airline.name}`, `Rezervēt lidojumus pie ${airline.name}`), closed, there('yes', x(`${airline.name}, read 13:23 EET`, `${airline.name}, прочитано в 13:23 EET`, `${airline.name}, nolasīts 13:23 EET`)), suspended],
          ],
          x(`${ORG.name} granted`, `${ORG.name} выдал`, `${ORG.name} piešķīra`),
          x('The service allows now', 'Сервис разрешает сейчас', 'Pakalpojums pašlaik atļauj'),
        ),
        {
          kind: 'facts',
          rows: [
            ender,
            [x('To lift the suspension', 'Чтобы снять приостановку', 'Lai atceltu apturēšanu'), x('A new curator accepts Courier, then two different people approve writing and booking', 'Новый куратор принимает Courier, затем два разных человека одобряют запись и бронирование', 'Jauns kurators pieņem Courier, pēc tam divi dažādi cilvēki apstiprina rakstīšanu un rezervēšanu')],
            [x('Nobody inherits the rights', 'Права никто не наследует', 'Tiesības neviens nemanto'), x('The former curator and their manager decide nothing here', 'Прежний куратор и его руководитель здесь ничего не решают', 'Bijušais kurators un viņa vadītājs šeit neko nelemj')],
          ],
        },
      ],
      acts: {
        open: { text: x('Assign a curator', 'Назначить куратора', 'Iecelt kuratoru'), kind: 'primary' },
        restore: { text: x('Ask to restore writing', 'Запросить право записи', 'Lūgt atjaunot rakstīšanu'), kind: 'quiet', off: x('First a new curator accepts Courier.', 'Сначала Courier принимает новый куратор.', 'Vispirms Courier pieņem jauns kurators.') },
        grant: { text: x('The grant of Courier', 'Поручение Courier', 'Courier pilnvarojums'), kind: 'plain' },
        connections: { text: x('Connections of Courier', 'Подключения Courier', 'Courier savienojumi'), kind: 'plain' },
      },
    }),
    unknown: () => ({
      title: x('What Quay Forum allows is not known', 'Что разрешает Quay Forum, неизвестно', 'Ko atļauj Quay Forum, nav zināms'),
      crumb: crumbForum,
      lead: x(
        'Quay Forum did not answer the check at 14:10 EET. A draft waits until it does.',
        'Quay Forum не ответил на сверку в 14:10 EET. Черновик ждёт ответа.',
        'Quay Forum neatbildēja uz pārbaudi plkst. 14:10 EET. Melnraksts gaida atbildi.',
      ),
      marks: stateOf(ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open'), x('No answer at 14:10 EET; the last answer was at 13:23 EET', 'В 14:10 EET ответа нет; последний ответ был в 13:23 EET', '14:10 EET atbildes nav; pēdējā atbilde bija 13:23 EET')),
      blocks: [
        three(caption, agent.name, [
          [t.read, mineOf(true), there('unknown', x('no answer at 14:10 EET', 'нет ответа в 14:10 EET', 'nav atbildes 14:10 EET')), ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open', x('the forum itself decides each read', 'каждое чтение решает сам форум', 'par katru lasīšanu lemj pats forums'))],
          [t.draft, mineOf(true), there('unknown', x('no answer at 14:10 EET', 'нет ответа в 14:10 EET', 'nav atbildes 14:10 EET')), waits(x('a write needs a fresh answer', 'для записи нужен свежий ответ', 'rakstīšanai vajadzīga svaiga atbilde'))],
          [t.publish, mineOf(false), there('unknown', x('no answer at 14:10 EET', 'нет ответа в 14:10 EET', 'nav atbildes 14:10 EET')), cannot(notYours)],
        ]),
        rule(),
      ],
      acts: { refresh: acts.refresh('primary'), revoke: acts.stop, back: { text: x('Back to connections', 'К подключениям', 'Atpakaļ pie savienojumiem'), kind: 'plain' } },
    }),
    'access-stale': () => ({
      title: x('The answer of Quay Forum is 47 minutes old', 'Ответу Quay Forum 47 минут', 'Quay Forum atbilde ir 47 minūtes veca'),
      crumb: crumbForum,
      lead: x(
        'The table shows what the forum allowed at 13:23 EET. A draft waits for a fresh answer.',
        'В таблице то, что форум разрешал в 13:23 EET. Черновик ждёт свежего ответа.',
        'Tabulā ir tas, ko forums atļāva 13:23 EET. Melnraksts gaida svaigu atbildi.',
      ),
      marks: stateOf(ring(x('Not current', 'Не актуально', 'Nav aktuāls'), 'open'), x('13:23 EET, 47 minutes ago', '13:23 EET, 47 минут назад', '13:23 EET, pirms 47 minūtēm')),
      blocks: [aged(), rule()],
      acts: { refresh: acts.refresh('primary'), revoke: acts.stop },
    }),
    refreshing: () => ({
      title: x('Reading what Quay Forum allows', 'Читаем, что разрешает Quay Forum', 'Nolasa, ko atļauj Quay Forum'),
      crumb: crumbForum,
      lead: x(
        'Below is the last answer, from 13:23 EET. You can close this page: the reading goes on.',
        'Ниже — последний ответ, от 13:23 EET. Страницу можно закрыть: чтение продолжится.',
        'Zemāk ir pēdējā atbilde, 13:23 EET. Lapu var aizvērt: nolasīšana turpināsies.',
      ),
      blocks: [{ kind: 'busy', text: x('Waiting for the answer of Quay Forum.', 'Ждём ответ Quay Forum.', 'Gaida Quay Forum atbildi.'), rows: 1 }, aged()],
      acts: { back: { text: x('Back to connections', 'К подключениям', 'Atpakaļ pie savienojumiem'), kind: 'plain' } },
      events: {
        done: x('Nothing changed at the forum', 'На форуме ничего не изменилось', 'Forumā nekas nav mainījies'),
        changed: x('The rights changed at the forum', 'На форуме права изменились', 'Forumā tiesības ir mainījušās'),
      },
    }),
    'changed-meanwhile': () => ({
      title: x('The rights changed while this page was open', 'Права изменились, пока эта страница была открыта', 'Tiesības mainījās, kamēr šī lapa bija atvērta'),
      crumb: crumbForum,
      lead: x(
        'Quay Forum changed the role of member-42 at 14:11 EET. Your decision was about the earlier version, so it was refused and nothing was recorded.',
        'Quay Forum изменил роль member-42 в 14:11 EET. Ваше решение относилось к прежней версии, поэтому оно отклонено и ничего не записано.',
        'Quay Forum mainīja member-42 lomu 14:11 EET. Jūsu lēmums attiecās uz iepriekšējo versiju, tāpēc tas tika noraidīts un nekas nav ierakstīts.',
      ),
      marks: [
        [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), ring(x('Refused: old version', 'Отклонено: старая версия', 'Noraidīts: veca versija'), 'over')],
        [x('Atlas can still', 'Atlas по-прежнему может', 'Atlas joprojām var'), ring(x('Only read', 'Только читать', 'Tikai lasīt'), 'lit')],
      ],
      blocks: [
        {
          kind: 'compare',
          caption: x('What Quay Forum allows, before and after the change', 'Что разрешает Quay Forum до и после изменения', 'Ko Quay Forum atļauj pirms un pēc izmaiņas'),
          cols: [x('You had open, read 14:10 EET', 'Было открыто, прочитано в 14:10 EET', 'Bija atvērts, nolasīts 14:10 EET'), x('Now, read 14:12 EET', 'Сейчас, прочитано в 14:12 EET', 'Tagad, nolasīts 14:12 EET')],
          same: x('Not changed', 'Не изменилось', 'Nav mainījies'),
          rows: [
            { term: t.read, a: x('Allowed', 'Разрешено', 'Atļauts'), b: x('Allowed', 'Разрешено', 'Atļauts') },
            { term: t.draft, a: x('Not allowed', 'Не разрешено', 'Nav atļauts'), b: x('Not allowed', 'Не разрешено', 'Nav atļauts') },
            { term: t.publish, a: x('Allowed', 'Разрешено', 'Atļauts'), b: x('Only with a person', 'Только с человеком', 'Tikai ar cilvēku'), changed: true, why: x('The forum took back the role "Author"', 'Форум снял роль «Автор»', 'Forums atņēma lomu «Autors»') },
          ],
        },
      ],
      acts: { review: { text: x('Decide on the new version', 'Решить по новой версии', 'Lemt par jauno versiju'), kind: 'primary' } },
    }),
    'review-requested': () => ({
      title: x('A review was requested', 'Запрошена проверка', 'Pārskatīšana ir pieprasīta'),
      crumb: crumbForum,
      lead: x(
        'The administrator of Quay Forum was asked to look at the role of member-42. They cannot widen your grant.',
        'Администратора Quay Forum попросили проверить роль member-42. Расширить ваше поручение он не может.',
        'Quay Forum administratoram lūgts pārskatīt member-42 lomu. Paplašināt jūsu pilnvarojumu viņš nevar.',
      ),
      marks: [
        [x('Review', 'Проверка', 'Pārskatīšana'), ring(x('Requested', 'Запрошена', 'Pieprasīta'), 'open', day('14:10'))],
        [x('In effect meanwhile', 'Пока действует', 'Pagaidām spēkā'), ring(x('Only what both allow', 'Только разрешённое обеими сторонами', 'Tikai tas, ko atļauj abi'), 'lit', x('your grant and the forum', 'поручение и форум', 'pilnvarojums un forums'))],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Sent to', 'Кому отправлено', 'Kam nosūtīts'), x('The administrator of Quay Forum', 'Администратору Quay Forum', 'Quay Forum administratoram')],
            [x('What was sent', 'Что отправлено', 'Kas nosūtīts'), x('The three values for member-42, and nothing about you or other services', 'Три значения для member-42 и ничего о вас или других сервисах', 'Trīs vērtības par member-42 un nekā par jums vai citiem pakalpojumiem')],
            [x('They can', 'Он может', 'Viņš var'), x('Change the role of member-42 at the forum', 'Изменить роль member-42 на форуме', 'Mainīt member-42 lomu forumā')],
            [t.widen, t.widenSaid],
          ],
        },
      ],
      acts: {
        back: { text: x('Back to the comparison', 'Назад к сравнению', 'Atpakaļ pie salīdzinājuma'), kind: 'quiet' },
        connections: { text: t.connections, kind: 'plain' },
      },
    }),
    resolved: () => ({
      title: x('Your grant is narrowed to reading', 'Ваше поручение сужено до чтения', 'Jūsu pilnvarojums sašaurināts līdz lasīšanai'),
      crumb: crumbForum,
      lead: x(
        'The decision is recorded as a new revision of the grant. A check right after it shows that your grant and what is in effect now agree: reading.',
        'Решение записано как новая версия поручения. Сверка сразу после него показывает, что ваше поручение и действующие права теперь совпадают: чтение.',
        'Lēmums ir ierakstīts kā jauna pilnvarojuma versija. Pārbaude uzreiz pēc tā rāda, ka jūsu pilnvarojums un spēkā esošais tagad sakrīt: lasīšana.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Decided by', 'Кто решил', 'Kas lēma'), [PEOPLE.owner, day('14:13')]],
            [x('Decision', 'Решение', 'Lēmums'), x('Drafts removed from the grant; reading stays', 'Черновики убраны из поручения; чтение остаётся', 'Melnraksti izņemti no pilnvarojuma; lasīšana paliek')],
            [x('Revision of the grant', 'Версия поручения', 'Pilnvarojuma versija'), x('4, after revision 3 of 3 Nov 2026', '4, после версии 3 от 3 ноября 2026', '4, pēc 3. versijas (2026. gada 3. novembris)')],
            [x('Check after the decision', 'Сверка после решения', 'Pārbaude pēc lēmuma'), [ring(x('In effect: reading', 'Действует: чтение', 'Spēkā: lasīšana'), 'held'), x('Quay Forum, read 14:14 EET', 'Quay Forum, прочитано в 14:14 EET', 'Quay Forum, nolasīts 14:14 EET')]],
            [x('The role at the forum', 'Роль на форуме', 'Loma forumā'), x('Whatever it allows beyond reading stays without effect for Atlas', 'Что бы она ни разрешала сверх чтения, для Atlas это не действует', 'Lai ko tā atļautu papildus lasīšanai, uz Atlas tas neattiecas')],
            [x('To give drafts back', 'Чтобы вернуть черновики', 'Lai atdotu melnrakstus'), t.widenSaid],
          ],
        },
      ],
      acts: {
        revoke: acts.stop,
        connections: { text: t.connections, kind: 'quiet' },
        activity: { text: x('Open the activity', 'Открыть историю действий', 'Atvērt darbību vēsturi'), kind: 'plain' },
      },
    }),
    'revoked-stored-only': () => ({
      title: x('Revoked; Hotel Linden has not confirmed', 'Отозвано; Hotel Linden не подтвердил', 'Atsaukts; Hotel Linden nav apstiprinājis'),
      crumb: x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas Hotel Linden'),
      lead: x(
        `As of ${day('12:02', 30)}, Hotel Linden has stored the notice and has not reported that it applied it. What it still accepts is not known.`,
        `По состоянию на ${day('12:02', 30)} Hotel Linden сохранил уведомление, но не сообщил, что применил его. Что он ещё принимает, неизвестно.`,
        `Stāvoklis ${day('12:02', 30)}: Hotel Linden ir saglabājis paziņojumu, bet nav ziņojis, ka to piemērojis. Ko tas vēl pieņem, nav zināms.`,
      ),
      marks: [
        [x('At PactLatch', 'В PactLatch', 'PactLatch pusē'), ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'held', '12:00 EET')],
        [x('At Hotel Linden', 'В Hotel Linden', 'Hotel Linden pusē'), ring(x('Not confirmed', 'Не подтверждено', 'Nav apstiprināts'), 'alert', x('overdue since 12:00:30 EET', 'просрочено с 12:00:30 EET', 'kavēts kopš 12:00:30 EET'))],
      ],
      blocks: [
        seal(x('What each site did with the revocation', 'Что каждый сайт сделал с отзывом', 'Ko katra vietne izdarīja ar atsaukumu'), x('Confirmed at 1 of 3 sites', 'Подтверждено на 1 из 3 сайтов', 'Apstiprināts 1 no 3 vietnēm'), [
          { site: 'forum', name: SITES.forum.name, status: ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held', x('check at the site, 12:01 EET', 'проверка на сайте, 12:01 EET', 'pārbaude vietnē, 12:01 EET')), ring: 'on' },
          {
            site: 'hotel',
            name: SITES.hotel.name,
            status: ring(x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts'), 'open', x('12:00 EET, no report since', '12:00 EET, с тех пор сообщений нет', '12:00 EET, kopš tā laika ziņojumu nav')),
            ring: 'asked',
            rows: [
              [x('This grant', 'Это поручение', 'Šis pilnvarojums'), x(`Search rooms, reserve a stay: ${t.oneStay}`, `Искать номера, бронировать проживание: ${t.oneStay}`, `Meklēt numurus, rezervēt uzturēšanos: ${t.oneStay}`)],
              [x('Revision', 'Ревизия', 'Revīzija'), x(`${REVOCATION.revision} stored; not reported as applied`, `${REVOCATION.revision} сохранена; о применении не сообщалось`, `${REVOCATION.revision} saglabāta; par piemērošanu nav ziņots`)],
            ],
            link: w.link('detail', x('Open Hotel Linden', 'Открыть Hotel Linden', 'Atvērt Hotel Linden')),
          },
          { site: 'shop', name: SITES.shop.name, status: ring(x('No answer', 'Нет ответа', 'Nav atbildes'), 'alert', x('the notice was not delivered', 'уведомление не доставлено', 'paziņojums nav piegādāts')), ring: 'off' },
        ]),
      ],
      acts: { open: { text: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukšanu'), kind: 'quiet' } },
    }),
    active: () => ({
      title: air,
      crumb: agent.name,
      lead: x(
        `Bookings without asking you, up to ${limit} in total, until ${until}.`,
        `Брони без вопросов к вам, всего до ${limit}, до ${until}.`,
        `Rezervācijas, jums nejautājot, kopā līdz ${limit}, līdz ${until}.`,
      ),
      blocks: [budget(SPENT), { kind: 'facts', rows: terms(ring(t.active, 'lit')) }, part(past())],
      acts: {
        pause: { text: x('Pause the grant', 'Приостановить поручение', 'Apturēt pilnvarojumu'), kind: 'quiet' },
        revoke,
        requested: { text: x('What was asked', 'Что было запрошено', 'Kas tika prasīts'), kind: 'plain' },
        history: { text: t.history, kind: 'plain' },
      },
      events: {
        'budget-low': x('One more booking was paid', 'Оплачена ещё одна бронь', 'Apmaksāta vēl viena rezervācija'),
        expired: x('The term ended', 'Срок истёк', 'Termiņš beidzās'),
        'org-suspended': x(`${ORG.name} suspended Atlas`, `${ORG.name} приостановил Atlas`, `${ORG.name} apturēja Atlas`),
      },
    }),
    'requested-vs-granted': () => ({
      title: x('What Atlas asked and what you granted', 'Что запросил Atlas и что вы выдали', 'Ko Atlas prasīja un ko jūs piešķīrāt'),
      crumb: air,
      lead: x(
        `Atlas asked for ${eur(ASKED)}. The policy of ${ORG.name} allowed ${limit} at most, and that is what you granted.`,
        `Atlas запросил ${eur(ASKED)}. Политика ${ORG.name} разрешила не более ${limit}, и именно столько вы выдали.`,
        `Atlas prasīja ${eur(ASKED)}. ${ORG.name} politika atļāva ne vairāk kā ${limit}, un tieši tik jūs piešķīrāt.`,
      ),
      blocks: [
        {
          kind: 'compare',
          caption: x('Asked and granted, term by term', 'Запрошено и выдано, по условиям', 'Prasīts un piešķirts, pa nosacījumiem'),
          cols: [x('Atlas asked', 'Atlas запросил', 'Atlas prasīja'), x('You granted', 'Вы выдали', 'Jūs piešķīrāt')],
          same: x('Asked and granted', 'Запрошено и выдано', 'Prasīts un piešķirts'),
          rows: [
            { term: x('Action', 'Действие', 'Darbība'), both: x(`Book flights at ${airline.name}`, `Бронировать рейсы в ${airline.name}`, `Rezervēt lidojumus pie ${airline.name}`) },
            { term: x('All bookings together', 'Все брони вместе', 'Visas rezervācijas kopā'), a: eur(ASKED), b: limit, changed: true, why: x(`${POLICY.name}, version ${POLICY.published}`, `«${POLICY.name}», версия ${POLICY.published}`, `«${POLICY.name}», versija ${POLICY.published}`) },
            { term: x('Number of bookings', 'Число броней', 'Rezervāciju skaits'), both: '2' },
            { term: t.term, both: x(`until ${until}`, `до ${until}`, `līdz ${until}`) },
            { term: t.passing, a: t.asked, b: ring(t.notGranted, 'over'), changed: true, why: x('Off unless you turn it on', 'Выключена, пока вы не включите', 'Izslēgta, līdz ieslēdzat') },
          ] as Line[],
        },
      ],
      acts: { back: { text: x('Back to the grant', 'Назад к поручению', 'Atpakaļ pie pilnvarojuma'), kind: 'quiet' } },
    }),
    'budget-low': () => ({
      title: x('Both bookings of this grant are used', 'Обе брони по поручению использованы', 'Abas šī pilnvarojuma rezervācijas izlietotas'),
      crumb: air,
      lead: x(
        `Every next booking comes to you, whatever it costs. ${eur(airline.limit - SPENT - LATER)} of ${limit} is left unused.`,
        `Каждая следующая бронь придёт к вам, сколько бы она ни стоила. Из ${limit} не использовано ${eur(airline.limit - SPENT - LATER)}.`,
        `Katra nākamā rezervācija nonāks pie jums, lai cik tā maksātu. No ${limit} neizlietoti palika ${eur(airline.limit - SPENT - LATER)}.`,
      ),
      blocks: [
        budget(SPENT + LATER),
        { kind: 'facts', rows: terms(ring(x('Active, no bookings left', 'Активно, броней не осталось', 'Aktīvs, rezervāciju vairs nav'), 'alert'), SPENT + LATER) },
        past([[day('14:20'), agent.name, x(`Booked a flight for ${eur(LATER)}.`, `Забронировал рейс за ${eur(LATER)}.`, `Rezervēja lidojumu par ${eur(LATER)}.`)]]),
      ],
      acts: { back: { text: x('Back to the grant', 'Назад к поручению', 'Atpakaļ pie pilnvarojuma'), kind: 'quiet' }, revoke },
    }),
    'budget-exhausted': () => ({
      title: x('The budget does not cover the next booking', 'Бюджета не хватает на следующую бронь', 'Budžets nesedz nākamo rezervāciju'),
      crumb: air,
      lead: x(
        `Atlas asks to book a flight for ${eur(ORDER)}; ${left} is left. Nothing is taken from the grant for it: the booking needs a decision of yours.`,
        `Atlas просит забронировать рейс за ${eur(ORDER)}; осталось ${left}. По поручению за него ничего не списывается: для брони нужно ваше решение.`,
        `Atlas lūdz rezervēt lidojumu par ${eur(ORDER)}; atlikums ir ${left}. No pilnvarojuma par to nekas netiek ņemts: rezervācijai vajadzīgs jūsu lēmums.`,
      ),
      blocks: [
        budget(SPENT, x(`${left} left; ${eur(ORDER - LEFT)} short for this booking`, `осталось ${left}; на эту бронь не хватает ${eur(ORDER - LEFT)}`, `atlikums ${left}; šai rezervācijai trūkst ${eur(ORDER - LEFT)}`)),
        {
          kind: 'facts',
          rows: [
            [x('The booking that waits', 'Бронь, которая ждёт', 'Rezervācija, kas gaida'), [eur(ORDER), ring(x('Needs your decision', 'Нужно ваше решение', 'Vajadzīgs jūsu lēmums'), 'alert')]],
            [x('Part of it from the grant', 'Часть из поручения', 'Daļa no pilnvarojuma'), x('Never: a booking is covered whole or not at all', 'Никогда: бронь покрывается целиком или не покрывается', 'Nekad: rezervācija tiek segta pilnībā vai netiek segta')],
            [x('After the term', 'После срока', 'Pēc termiņa'), x('What is left is not carried over', 'Остаток не переносится', 'Atlikums netiek pārnests')],
          ],
        },
      ],
      acts: { decide: { text: x('Decide on this booking', 'Решить по этой брони', 'Lemt par šo rezervāciju'), kind: 'primary' }, revoke },
    }),
    paused: () => ({
      title: x('You paused this grant', 'Вы приостановили это поручение', 'Jūs apturējāt šo pilnvarojumu'),
      crumb: air,
      lead: x(
        'While it is paused, every booking comes to you. The budget and the term are kept, and the term keeps running.',
        'Пока оно приостановлено, каждая бронь приходит к вам. Бюджет и срок сохраняются, срок продолжает идти.',
        'Kamēr tas ir apturēts, katra rezervācija nonāk pie jums. Budžets un termiņš saglabājas, termiņš turpina ritēt.',
      ),
      blocks: [
        { kind: 'facts', rows: [...terms(ring(x('Paused by you', 'Приостановлено вами', 'Jūsu apturēts'), 'open', day('14:10'))), [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), x(`${left} of ${limit}, kept`, `${left} из ${limit}, сохраняется`, `${left} no ${limit}, saglabājas`)]] },
      ],
      acts: { resume: { text: x('Resume the grant', 'Возобновить поручение', 'Turpināt pilnvarojumu'), kind: 'primary' }, revoke },
    }),
    expired: () => ({
      title: x('The term of this grant ended', 'Срок этого поручения истёк', 'Šī pilnvarojuma termiņš ir beidzies'),
      crumb: air,
      lead: x(
        `The grant ended on ${last}. Atlas stays connected to ${airline.name}; every booking now comes to you.`,
        `Поручение закончилось ${last}. Atlas остаётся подключён к ${airline.name}; каждая бронь теперь приходит к вам.`,
        `Pilnvarojums beidzās ${last}. Atlas paliek savienots ar ${airline.name}; katra rezervācija tagad nonāk pie jums.`,
      ),
      marks: [
        [t.state, ring(x('Ended', 'Завершено', 'Beidzies'), 'over', last)],
        [x('Not spent', 'Не потрачено', 'Nav iztērēts'), { text: left, note: x('not carried over', 'не переносится', 'netiek pārnests') }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Spent under it', 'Потрачено по нему', 'Ar to iztērēts'), x(`${eur(SPENT)} of ${limit}, 1 booking`, `${eur(SPENT)} из ${limit}, 1 бронь`, `${eur(SPENT)} no ${limit}, 1 rezervācija`)],
            [x('Its bookings and receipts', 'Его брони и квитанции', 'Tā rezervācijas un kvītis'), x('Kept', 'Сохраняются', 'Saglabājas')],
            [x('A new grant', 'Новое поручение', 'Jauns pilnvarojums'), x('Atlas asks, and you decide again with new limits', 'Atlas запрашивает, и вы решаете заново с новыми лимитами', 'Atlas prasa, un jūs lemjat no jauna ar jauniem limitiem')],
          ],
        },
      ],
      acts: { history: { text: t.history, kind: 'quiet' } },
    }),
    revoked: () => ({
      title: x('You revoked this grant', 'Вы отозвали это поручение', 'Jūs atsaucāt šo pilnvarojumu'),
      crumb: air,
      lead: x(
        `Since ${day('14:13')} Atlas books nothing at ${airline.name} without your decision.`,
        `С ${day('14:13')} Atlas ничего не бронирует в ${airline.name} без вашего решения.`,
        `Kopš ${day('14:13')} Atlas neko nerezervē pie ${airline.name} bez jūsu lēmuma.`,
      ),
      blocks: [
        {
          kind: 'parts',
          items: [
            { title: 'PactLatch', status: ring(x('Stopped', 'Остановлено', 'Apturēts'), 'held', day('14:13')), by: x(`No new booking is sent under this grant. One that waited, ${eur(11800)}, was stopped.`, `По этому поручению новые брони не отправляются. Одна ожидавшая, ${eur(11800)}, остановлена.`, `Ar šo pilnvarojumu jaunas rezervācijas netiek sūtītas. Viena gaidošā, ${eur(11800)}, tika apturēta.`) },
            { title: airline.name, status: ring(x('Nothing to confirm', 'Подтверждать нечего', 'Nav ko apstiprināt'), 'held'), by: x('The grant is kept at PactLatch, not at the airline.', 'Поручение хранится в PactLatch, а не у авиакомпании.', 'Pilnvarojums glabājas PactLatch, nevis pie aviokompānijas.') },
            { title: x('Already sent', 'Уже отправлено', 'Jau nosūtīts'), status: ring(x('Outcome not known yet', 'Исход пока неизвестен', 'Iznākums vēl nav zināms'), 'open', x('sent 14:12 EET', 'отправлено в 14:12 EET', 'nosūtīts 14:12 EET')), by: x(`One flight booking, ${eur(ORDER)}. Revoking does not cancel it.`, `Одна бронь рейса, ${eur(ORDER)}. Отзыв её не отменяет.`, `Viena lidojuma rezervācija, ${eur(ORDER)}. Atsaukšana to neatceļ.`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Revoked by', 'Кто отозвал', 'Kas atsauca'), PEOPLE.owner],
            [x('Left when it was revoked', 'Остаток на момент отзыва', 'Atlikums atsaukšanas brīdī'), { text: left, note: x('no longer available', 'больше недоступны', 'vairs nav pieejami') }],
            [x('To grant again', 'Чтобы выдать снова', 'Lai piešķirtu vēlreiz'), x('A new request and a new decision. This grant does not come back.', 'Новый запрос и новое решение. Это поручение не возвращается.', 'Jauns pieprasījums un jauns lēmums. Šis pilnvarojums neatgriežas.')],
          ],
        },
      ],
      acts: { result: { text: x('What was stopped and sent', 'Что остановлено и отправлено', 'Kas apturēts un kas nosūtīts'), kind: 'quiet' }, history: { text: t.history, kind: 'plain' } },
    }),
    delegated: () => ({
      title: x('This grant was passed on once', 'Это поручение передано один раз', 'Šis pilnvarojums nodots vienreiz'),
      crumb: air,
      lead: x(
        'You allowed passing on in the limits of this grant. Atlas gave its helper a narrower part: searching, never booking.',
        'В лимитах этого поручения вы разрешили передачу. Atlas передал помощнику более узкую часть: поиск, но не бронирование.',
        'Šī pilnvarojuma limitos jūs atļāvāt nodošanu. Atlas nodeva palīgam šaurāku daļu: meklēšanu, nekad rezervēšanu.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: PEOPLE.owner, status: ring(x('Granted', 'Выдал', 'Piešķīra'), 'held'), by: x(`To Atlas: book flights at ${airline.name}, up to ${limit}, until ${until}`, `Агенту Atlas: бронировать рейсы в ${airline.name}, до ${limit}, до ${until}`, `Aģentam Atlas: rezervēt lidojumus pie ${airline.name}, līdz ${limit}, līdz ${until}`) },
            { title: agent.name, status: ring(x('Holds and passed on', 'Держит и передал', 'Tur un nodeva tālāk'), 'lit'), by: x('To its helper: search flights only', 'Своему помощнику: только поиск рейсов', 'Savam palīgam: tikai lidojumu meklēšana') },
            {
              title: x('Helper of Atlas', 'Помощник Atlas', 'Atlas palīgs'),
              status: ring(x('Holds the narrower part', 'Держит более узкую часть', 'Tur šaurāko daļu'), 'lit'),
              rows: [
                [x('May', 'Может', 'Drīkst'), x('Search flights', 'Искать рейсы', 'Meklēt lidojumus')],
                [x('May not', 'Не может', 'Nedrīkst'), x('Book, pay, or pass the grant on again', 'Бронировать, платить или передавать поручение дальше', 'Rezervēt, maksāt vai nodot pilnvarojumu tālāk')],
                [t.term, x('Until 30 Dec 2026, 14:10 EET, shorter than the parent', 'До 30 декабря 2026, 14:10 EET, короче родительского', 'Līdz 2026. gada 30. decembrim, 14:10 EET, īsāks par vecāka termiņu')],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [t.passing, x('Allowed, narrower only', 'Разрешена, только более узкая', 'Atļauta, tikai šaurāka')],
            [x('If you revoke this grant', 'Если вы отзовёте это поручение', 'Ja atsauksiet šo pilnvarojumu'), x('The helper loses its part at the same moment', 'Помощник теряет свою часть в тот же момент', 'Palīgs tajā pašā brīdī zaudē savu daļu')],
            [x('A wider part for the helper', 'Более широкая часть для помощника', 'Plašāka daļa palīgam'), x('Refused: a child never holds more than its parent', 'Отказ: дочернее поручение никогда не шире родительского', 'Atteikums: pakārtotais nekad nav plašāks par vecāku')],
          ],
        },
      ],
      acts: { back: { text: x('Back to connections', 'К подключениям', 'Atpakaļ pie savienojumiem'), kind: 'quiet' }, revoke },
    }),
    'org-suspended': () => ({
      title: x(`${ORG.name} suspended this grant`, `${ORG.name} приостановил это поручение`, `${ORG.name} apturēja šo pilnvarojumu`),
      crumb: air,
      lead: x(
        `An administrator of ${ORG.name} suspended Atlas on ${day('14:15')}. While it lasts, every booking is refused.`,
        `Администратор ${ORG.name} приостановил Atlas ${day('14:15')}. Пока это действует, каждая бронь отклоняется.`,
        `${ORG.name} administrators apturēja Atlas ${day('14:15')}. Kamēr tas ir spēkā, katra rezervācija tiek noraidīta.`,
      ),
      marks: [
        [t.state, ring(x('Suspended by the organization', 'Приостановлено организацией', 'Organizācijas apturēts'), 'alert')],
        [x('By you', 'Вами', 'Jūs'), ring(x('No change', 'Без изменений', 'Bez izmaiņām'), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('By what right', 'По какому праву', 'Ar kādām tiesībām'), x(`You are a member of ${ORG.name}, and its policy covers the agents of its members`, `Вы участник ${ORG.name}, и её политика распространяется на агентов участников`, `Jūs esat ${ORG.name} dalībnieks, un tās politika attiecas uz dalībnieku aģentiem`)],
            [x('Who can lift it', 'Кто может снять', 'Kas var atcelt'), x(`An administrator of ${ORG.name}, not you`, `Администратор ${ORG.name}, не вы`, `${ORG.name} administrators, ne jūs`)],
            [x('Your grant', 'Ваше поручение', 'Jūsu pilnvarojums'), x(`Kept as you made it: ${left} of ${limit} left, until ${until}`, `Сохраняется в вашем виде: осталось ${left} из ${limit}, до ${until}`, `Saglabājas, kā to izveidojāt: atlikums ${left} no ${limit}, līdz ${until}`)],
            [x('When it is lifted', 'Когда приостановку снимут', 'Kad apturēšanu atcels'), x('The grant works again without a new decision of yours, if the term has not ended', 'Поручение снова действует без вашего нового решения, если срок не истёк', 'Pilnvarojums atkal darbojas bez jūsu jauna lēmuma, ja termiņš nav beidzies')],
          ],
        },
      ],
      acts: { revoke, history: { text: t.history, kind: 'quiet' }, connections: { text: t.connections, kind: 'plain' } },
    }),
  };
  return states[state]?.();
};

export const d12: Record<string, Entry> = {
  'D12-CONSENT': {
    build: consent,
    frame: 'gate',
    base: 'requested-granted',
    plain: ['Request for access', 'Запрос доступа', 'Piekļuves pieprasījums'],
    noun: ['the request', 'запрос', 'pieprasījums'],
    part: ['The list of rights asked', 'список запрошенных прав', 'prasīto tiesību saraksts'],
    says: {
      forbidden: [
        'This request does not exist, or it was sent to another account. If Atlas gave you the link, sign in to the account that owns Atlas.',
        'Такого запроса нет, либо он отправлен в другой аккаунт. Если ссылку дал Atlas, войдите в аккаунт владельца Atlas.',
        'Šāda pieprasījuma nav, vai tas nosūtīts citam kontam. Ja saiti deva Atlas, pierakstieties Atlas īpašnieka kontā.',
      ],
      stale: [
        'This request was read 47 minutes ago and may have changed or expired. Refresh before you decide: a decision on an old version is refused.',
        'Этот запрос прочитан 47 минут назад и мог измениться или истечь. Обновите страницу перед решением: решение по старой версии отклоняется.',
        'Šis pieprasījums nolasīts pirms 47 minūtēm un varēja mainīties vai beigties. Atsvaidziniet pirms lēmuma: lēmums par vecu versiju tiek noraidīts.',
      ],
      offline: [
        'Nothing can be decided without a connection. The request waits, and nothing is granted or disclosed meanwhile.',
        'Без соединения решить ничего нельзя. Запрос ждёт, и за это время ничего не выдаётся и не раскрывается.',
        'Bez savienojuma neko nevar izlemt. Pieprasījums gaida, un pa to laiku nekas netiek piešķirts vai atklāts.',
      ],
      reopen: [
        'You signed in again and came back to this request. Nothing was decided while you were away: the choices below are empty, as before.',
        'Вы снова вошли и вернулись к этому запросу. Пока вас не было, ничего не решено: варианты ниже пусты, как и раньше.',
        'Jūs atkal pierakstījāties un atgriezāties pie šī pieprasījuma. Kamēr bijāt prom, nekas nav izlemts: izvēles zemāk ir tukšas, kā iepriekš.',
      ],
    },
  },
  'D12-GRANT': {
    build: grant,
    frame: 'console',
    nav: 'connections',
    base: 'active',
    plain: ['Grant', 'Поручение', 'Pilnvarojums'],
    noun: ['the grant', 'поручение', 'pilnvarojums'],
    part: ['The history of this grant', 'история этого поручения', 'šī pilnvarojuma vēsture'],
    says: {
      stale: [
        'This grant was read at 13:23 EET, 47 minutes ago. The amount left may be lower now: refresh to see it. Revoking stays available.',
        'Это поручение прочитано в 13:23 EET, 47 минут назад. Остаток мог уменьшиться: обновите страницу, чтобы его увидеть. Отозвать можно в любом случае.',
        'Šis pilnvarojums nolasīts 13:23 EET, pirms 47 minūtēm. Atlikums tagad var būt mazāks: atsvaidziniet, lai to redzētu. Atsaukt var jebkurā gadījumā.',
      ],
      offline: [
        'This is the grant as your device loaded it at 14:10 EET, and it is not current. Nothing can be sent from here, a revocation included, until the connection returns.',
        'Это поручение в том виде, в каком его загрузило ваше устройство в 14:10 EET, и оно уже не актуально. Отсюда ничего нельзя отправить, включая отзыв, пока соединение не вернётся.',
        'Šis ir pilnvarojums, kādu to 14:10 EET ielādēja jūsu ierīce, un tas vairs nav aktuāls. No šejienes neko nevar nosūtīt, arī atsaukšanu, līdz savienojums atgriežas.',
      ],
      reopen: [
        'You signed in again and came back to this grant. It is the one the server holds: its limits were not changed while you were away.',
        'Вы снова вошли и вернулись к этому поручению. Это то, что хранит сервер: пока вас не было, его лимиты не менялись.',
        'Jūs atkal pierakstījāties un atgriezāties pie šī pilnvarojuma. Tas ir serverī glabātais: kamēr bijāt prom, tā limiti nav mainīti.',
      ],
    },
  },
};
