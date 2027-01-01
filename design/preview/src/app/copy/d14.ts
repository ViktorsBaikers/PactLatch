// D14: the origin card and its facts, the admission rules, the moderator's queue, an appeal and the dispute packet (K04).
// Every name, case, record, date and number is fictional. A count stands for a measure in a demonstration and is never a result of PactLatch.
import { DELTA, NOW, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Row, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { IDS, ORG_IDP } from '../ids';
import { ORG, PEOPLE, noAnswer, trace } from './common';
import { REPLAY, REVOCATION, SERVICES, STAFF } from './ops';
import { packetLists, type Statement } from './packet';

type Rows = [string, Cell | Cell[]][];
type Marks = [string, Cell][];
const ring = (text: string, tone: Tone): Cell => ({ text, tone });
const id = (text: string): Cell => ({ text, code: true });
// The mark that answers the question of the page is the heavier one.
const main = (text: string, tone: Tone): Cell => ({ text, tone, now: true });

const MONTHS = {
  sep: ['Sep', 'сентября', 'septembrī', 'septembrim'],
  nov: ['Nov', 'ноября', 'novembrī', 'novembrim'],
  dec: ['Dec', 'декабря', 'decembrī', 'decembrim'],
  jan: ['Jan', 'января', 'janvārī', 'janvārim'],
  feb: ['Feb', 'февраля', 'februārī', 'februārim'],
  mar: ['Mar', 'марта', 'martā', 'martam'],
} as const;
export type Month = keyof typeof MONTHS;
// One date in the reader's notation, always with its year and, when it has a time, its zone. till: the Latvian form after "līdz".
export const dates = (locale: Locale) => (day: number, month: Month, year: number, hm?: string, till = false) => {
  const time = hm ? `, ${hm} EET` : '';
  const m = MONTHS[month];
  return { en: `${day} ${m[0]} ${year}${time}`, ru: `${day} ${m[1]} ${year}${time}`, lv: `${year}. gada ${day}. ${m[till ? 3 : 2]}${time}` }[locale];
};

// The appeal of the story: the owner of Atlas disputes one incident Hotel Linden recorded. The reviewer works for the managed cloud and is neither party.
// late: the second appeal of the story, about the end of access that Paper Lantern confirmed late. block: the dispute of a block at Quay Forum, which the forum decides itself.
const APPEAL = { id: 'APL-0457', second: 'APL-0461', late: 'APL-0462', block: 'APL-0458', hotel: 'APL-0463', refusedForum: 'APL-0455', refusedHotel: 'APL-0464', revocation: 'rev_8d4s1k', incident: 'tsg_5h2k9d', correction: 'tsg_8m4q1x', event: 'evt_7q2m4c', key: 'key_4c81' };
const REVIEWER = STAFF.cloud;
const SECOND = STAFF.dutyBackup;
// The moderator's cases. The complaints come from the cloud's confidential queue (ABR numbers of D06).
const CASES = { mass: 'MOD-0412', entry: 'MOD-0409', name: 'MOD-0407', domain: 'MOD-0406', own: 'MOD-0414', abuse: 'ABR-0311', lost: 'ABR-0308', publisher: 'northgate.example' };
// The admission rules of the organization: version 3 is in force, version 4 is the draft of the simulation.
const RULES = { now: 3, draft: 4 };
// The packet of the flight: 199.00 agreed first, 206.00 agreed then, 213.00 on the airline's record.
const CHARGED = NOW.total + DELTA;
// ticket: the packet of another case, where the ticket is not known.
const PACKET = { file: `packet-${IDS.packet}.zip`, digest: 'sha256:7d1e44b9', correction: `${IDS.packet}-c1`, ticket: 'pkt_9t4v2k' };
const ISSUER = 'pactlatch.example';
const orgFrame = (user: string = PEOPLE.curator): Frame => ({ org: ORG.name, env: 'test', user });
const cloudFrame: Frame = { platform: 'cloud', user: REVIEWER };

// A request that was sent and got no answer: what is known, over the same form, and the trace of the request.
// kept: what the person typed is on the page or stored; without a form there is nothing to keep.
export const unanswered = (locale: Locale, pair: string, kept = true): Block[] => {
  const x = say3(locale);
  const n = noAnswer(locale);
  return [
    {
      kind: 'notice',
      alert: true,
      title: n.title,
      text: kept
        ? n.text
        : x(
            'It is not known whether PactLatch received this. Send it again: the same request is never carried out twice.',
            'Неизвестно, получил ли это PactLatch. Отправьте ещё раз: один и тот же запрос дважды не выполняется.',
            'Nav zināms, vai PactLatch to saņēma. Nosūtiet vēlreiz: viens un tas pats pieprasījums divreiz netiek izpildīts.',
          ),
    },
    { kind: 'facts', rows: [[x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'), { text: trace(pair), code: true }]] },
  ];
};
// A decision that got no answer, by its own name: it may be in force already.
const undecided = (locale: Locale, pair: string, where: Pick<AppSpec, 'crumb' | 'frame' | 'nav'>, act: string, why: string, arrived: string): AppSpec => {
  const x = say3(locale);
  return {
    title: x('Is the decision recorded?', 'Записано ли решение?', 'Vai lēmums ir ierakstīts?'),
    ...where,
    top: unanswered(locale, pair),
    blocks: [{ kind: 'facts', rows: [[x('You decided', 'Вы решили', 'Jūs izlēmāt'), { text: act, now: true }], [x('Reason', 'Причина', 'Iemesls'), why], [x('If it arrived', 'Если решение дошло', 'Ja lēmums pienāca'), arrived]] }],
    acts: {
      confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' },
      withdraw: { text: x('Withdraw the decision', 'Отозвать решение', 'Atsaukt lēmumu'), kind: 'quiet' },
    },
  };
};

const words = (locale: Locale) => {
  const x = say3(locale);
  const on = dates(locale);
  return {
    on,
    scope: x('Scope', 'Область', 'Tvērums'),
    source: x('Source', 'Источник', 'Avots'),
    checked: x('Checked', 'Проверено', 'Pārbaudīts'),
    holds: x('Holds', 'Действует', 'Spēkā'),
    level: x('Level', 'Уровень', 'Līmenis'),
    owner: x('Owner', 'Владелец', 'Īpašnieks'),
    publisher: x('Publisher', 'Издатель', 'Izdevējs'),
    version: x('Version', 'Версия', 'Versija'),
    issuer: x('Issuer', 'Эмитент', 'Emitents'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    nameThere: x('Name there', 'Имя там', 'Vārds tur'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    reason: x('Reason', 'Причина', 'Iemesls'),
    decision: x('Decision', 'Решение', 'Lēmums'),
    nextStep: x('Next step', 'Следующий шаг', 'Nākamais solis'),
    due: x('Due', 'Срок', 'Termiņš'),
    case: x('Case', 'Дело', 'Lieta'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    none: x('None', 'Нет', 'Nav'),
    notKnown: x('Not known', 'Неизвестно', 'Nav zināms'),
    noReply: x('No answer comes', 'Ответа не приходит', 'Atbilde nepienāk'),
    backCard: { text: x('Back to the origin card', 'К карточке происхождения', 'Uz izcelsmes kartīti'), kind: 'quiet' as const },
    demo: { kind: 'text', sim: true, text: x('Demonstration data: every count here is made up and measures nothing.', 'Демонстрационные данные: все числа здесь вымышлены и ничего не измеряют.', 'Demonstrācijas dati: visi skaitļi šeit ir izdomāti un neko nemēra.') } as Block,
    // The five levels of a fact.
    lv: {
      verified: ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held'),
      declared: ring(x('Declared, not verified', 'Заявлено, не проверено', 'Deklarēts, nav pārbaudīts'), 'open'),
      expired: ring(x('Expired', 'Истекло', 'Beidzies'), 'over'),
      revoked: ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'over'),
      unknown: { text: x('Unknown', 'Неизвестно', 'Nav zināms'), tone: 'open', note: x('no source has answered', 'ни один источник не ответил', 'neviens avots nav atbildējis') } as Cell,
    },
    // The four outcomes of an admission rule, each with its stable code.
    out: {
      allow: ring(x('Allow', 'Разрешить', 'Atļaut'), 'held'),
      consent: ring(x('Extra consent', 'Дополнительное согласие', 'Papildu piekrišana'), 'open'),
      review: ring(x('Manual review', 'Ручная проверка', 'Manuāla pārbaude'), 'alert'),
      deny: ring(x('Deny', 'Запретить', 'Aizliegt'), 'over'),
    },
  };
};

const trust: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const { forum, hotel, shop } = SITES;
  const title = x('Origin of Atlas', 'Происхождение Atlas', 'Atlas izcelsme');
  const stay = money(24000, locale);
  const denied = on(29, 'dec', 2026, '12:50');
  const incidentDay = on(22, 'dec', 2026, '18:04');
  const facts = (n: number) => x(n === 1 ? '1 fact' : `${n} facts`, n === 1 ? '1 факт' : `${n} фактов`, n === 1 ? '1 fakts' : `${n} fakti`);
  const head: Marks = [
    [x('Verified', 'Проверено', 'Pārbaudīti'), ring(facts(5), 'held')],
    [x('Declared, not verified', 'Заявлено, не проверено', 'Deklarēti, nav pārbaudīti'), ring(facts(1), 'open')],
    [x('Expired', 'Истекло', 'Beigušies'), ring(facts(1), 'over')],
    [x('Revoked', 'Отозвано', 'Atsaukti'), ring(facts(1), 'over')],
    [x('Unknown', 'Неизвестно', 'Nav zināms'), ring(facts(1), 'open')],
  ];
  const challenge = x('A challenge the installation answered', 'Запрос, на который ответила установка', 'Izaicinājums, uz kuru instalācija atbildēja');
  // One fact, one line: its level, how it is known, when it was checked and how long it holds. What needs attention comes first.
  const card: Block = {
    kind: 'table',
    caption: x('9 facts, the ones that need attention first', '9 фактов, сначала требующие внимания', '9 fakti, vispirms tie, kam vajadzīga uzmanība'),
    head: [x('Fact', 'Факт', 'Fakts'), t.level, x('How it is known', 'Откуда известно', 'Kā zināms'), t.checked, t.holds],
    rows: [
      { cells: [x(`History at ${shop.name}`, `История в ${shop.name}`, `Vēsture pakalpojumā ${shop.name}`), t.lv.unknown, x('The shop does not answer', 'Магазин не отвечает', 'Veikals neatbild'), { text: on(28, 'dec', 2026, '09:40'), note: x('its last answer', 'его последний ответ', 'tā pēdējā atbilde') }, x('Nothing is assumed', 'Ничего не предполагается', 'Nekas netiek pieņemts')] },
      { cells: [x('Version 2.0', 'Версия 2.0', 'Versija 2.0'), t.lv.revoked, x(`${agent.publisher}, the publisher`, `${agent.publisher}, издатель`, `${agent.publisher}, izdevējs`), on(28, 'dec', 2026, '09:40'), x('For good: a sign-in under it is refused', 'Навсегда: вход под ней отклоняется', 'Uz visiem laikiem: pierakstīšanās ar to tiek noraidīta')] },
      { cells: [x('First proof of Laptop', 'Первое подтверждение «Ноутбука»', '«Klēpjdatora» pirmais pierādījums'), t.lv.expired, challenge, on(3, 'nov', 2026), x(`Ended ${on(3, 'dec', 2026)}. A newer proof replaced it.`, `Истекло ${on(3, 'dec', 2026)}. Его заменило более новое.`, `Beidzās ${on(3, 'dec', 2026)}. To aizstāja jaunāks pierādījums.`)] },
      { cells: [x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), t.lv.declared, x(`${PEOPLE.owner} said so. The publisher has not confirmed it.`, `Так указал ${PEOPLE.owner}. Издатель её не подтвердил.`, `Tā norādīja ${PEOPLE.owner}. Izdevējs to nav apstiprinājis.`), { text: x('Never', 'Никогда', 'Nekad'), note: x(`declared ${on(14, 'dec', 2026)}`, `заявлена ${on(14, 'dec', 2026)}`, `deklarēta ${on(14, 'dec', 2026)}`) }, x('No term', 'Срока нет', 'Termiņa nav')] },
      { cells: [t.owner, t.lv.verified, x('PactLatch registry', 'Реестр PactLatch', 'PactLatch reģistrs'), on(3, 'nov', 2026), x('While the account is active', 'Пока активна учётная запись', 'Kamēr konts ir aktīvs')] },
      { cells: [x("The publisher's domain", 'Домен издателя', 'Izdevēja domēns'), t.lv.verified, x(`DNS record of ${agent.publisher}`, `Запись DNS домена ${agent.publisher}`, `Domēna ${agent.publisher} DNS ieraksts`), on(29, 'dec', 2026, '09:40'), x('Read again every day', 'Читается заново каждый день', 'Nolasa no jauna katru dienu')] },
      { cells: [x('Key of Laptop', 'Ключ «Ноутбука»', '«Klēpjdatora» atslēga'), t.lv.verified, challenge, on(29, 'dec', 2026, '13:23'), x(`Until ${on(28, 'jan', 2027)}`, `До ${on(28, 'jan', 2027)}`, `Līdz ${on(28, 'jan', 2027, undefined, true)}`)] },
      { cells: [x('Key of Server, paused', 'Ключ «Сервера», приостановлен', '«Servera» atslēga, apturēts'), t.lv.verified, challenge, on(4, 'dec', 2026), x(`Until ${on(3, 'jan', 2027)}`, `До ${on(3, 'jan', 2027)}`, `Līdz ${on(3, 'jan', 2027, undefined, true)}`)] },
      { cells: [t.issuer, t.lv.verified, x(`Status of ${ISSUER}`, `Статус ${ISSUER}`, `${ISSUER} statuss`), on(29, 'dec', 2026, '13:20'), x('For 24 hours', '24 часа', '24 stundas')] },
    ],
  };
  const history = (incidents: Cell | Cell[], resolved = '0'): Block => ({
    kind: 'table',
    caption: x(`What each service observed, ${on(3, 'nov', 2026)} to ${on(29, 'dec', 2026)}`, `Что наблюдал каждый сервис, с ${on(3, 'nov', 2026)} по ${on(29, 'dec', 2026)}`, `Ko novēroja katrs pakalpojums, no ${on(3, 'nov', 2026)} līdz ${on(29, 'dec', 2026, undefined, true)}`),
    head: [t.service, t.nameThere, x('Confirmed actions', 'Подтверждённые действия', 'Apstiprinātās darbības'), x('Incidents', 'Инциденты', 'Incidenti'), x('Disputes resolved', 'Разрешённые споры', 'Atrisinātie strīdi')],
    num: [2, 3, 4],
    rows: [
      { cells: [forum.name, id(forum.link), '14', '0', '0'] },
      { cells: [hotel.name, id(hotel.link), '3', incidents, resolved] },
      { cells: [shop.name, id(shop.link), t.notKnown, t.notKnown, t.notKnown] },
      { cells: [airline.name, id(airline.link), x('Not enough data', 'Данных недостаточно', 'Datu nepietiek'), '0', '0'] },
    ],
  });
  const method: Block = {
    kind: 'facts',
    rows: [
      [x('Counted', 'Учитывается', 'Tiek skaitīts'), x('Confirmed actions, incidents and resolved disputes, per service and per version, over 90 days', 'Подтверждённые действия, инциденты и разрешённые споры по каждому сервису и версии за 90 дней', 'Apstiprinātās darbības, incidenti un atrisinātie strīdi katram pakalpojumam un versijai 90 dienās')],
      [x('Counted once', 'Учитывается один раз', 'Skaita vienreiz'), x('An event that arrives twice, by its source and event ID', 'Событие, пришедшее дважды: по источнику и идентификатору события', 'Notikums, kas pienāk divreiz: pēc avota un notikuma ID')],
      [x('Not counted', 'Не учитывается', 'Netiek skaitīts'), { text: x('Private events of other services, ratings from elsewhere', 'Закрытые события других сервисов, чужие рейтинги', 'Citu pakalpojumu privātie notikumi, sveši vērtējumi'), withheld: true }],
      [x('Overall score', 'Общий балл', 'Kopējais vērtējums'), x('None. A denial names the facts that decided it.', 'Нет. В отказе названы факты, которые его определили.', 'Nav. Atteikumā nosaukti fakti, kas to noteica.')],
    ],
  };
  const historyHead: Block = { kind: 'head', text: x('History at each service', 'История в каждом сервисе', 'Vēsture katrā pakalpojumā') };
  const states: Record<string, () => AppSpec> = {
    facts: () => ({
      title,
      lead: x(
        'Nine facts about Atlas, each with its own source, time and level. They are never added up into one score.',
        'Девять фактов об Atlas, у каждого свой источник, время и уровень. В общий балл они не складываются.',
        'Deviņi fakti par Atlas, katram savs avots, laiks un līmenis. Vienā vērtējumā tie netiek saskaitīti.',
      ),
      marks: head,
      blocks: [card, historyHead, { ...history('1'), part: true }, method, t.demo],
      actsAt: 'head',
      acts: {
        'open-policy': { text: x('Admission rules', 'Правила допуска', 'Uzņemšanas noteikumi'), kind: 'quiet' },
        dispute: { text: x('Dispute a fact', 'Оспорить факт', 'Apstrīdēt faktu'), kind: 'quiet' },
        'new-service': { text: x('What a new service counts', 'Что учитывает новый сервис', 'Ko skaita jauns pakalpojums'), kind: 'plain' },
      },
    }),
    insufficient: () => ({
      title: x('Not enough observations', 'Наблюдений недостаточно', 'Novērojumu nepietiek'),
      // A second agent of the same owner, registered an hour ago: Atlas itself has a history.
      crumb: 'Relay',
      lead: x(
        `Relay was registered on ${on(29, 'dec', 2026, '13:05')}, and no service has reported an action yet. No score is shown and none is estimated.`,
        `Relay зарегистрирован ${on(29, 'dec', 2026, '13:05')}, и ни один сервис ещё не сообщил о его действиях. Балл не показан и не оценивается.`,
        `Relay reģistrēts ${on(29, 'dec', 2026, '13:05')}, un neviens pakalpojums vēl nav ziņojis par tā darbībām. Vērtējums netiek rādīts un netiek aplēsts.`,
      ),
      marks: [
        [t.owner, ring(x('Confirmed', 'Подтверждён', 'Apstiprināts'), 'held')],
        [t.version, ring(x('1.0, declared', '1.0, заявлена', '1.0, deklarēta'), 'open')],
        [x('History', 'История', 'Vēsture'), ring(x('Not enough data', 'Данных недостаточно', 'Datu nepietiek'), 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Observed actions', 'Наблюдаемые действия', 'Novērotās darbības'), x('None: no connection exists yet', 'Нет: подключений пока нет', 'Nav: savienojumu vēl nav')],
            [x('What a service is told', 'Что сообщается сервису', 'Ko paziņo pakalpojumam'), x('“Not enough data”, in these words. Never a number.', '«Данных недостаточно», этими словами. Число не сообщается.', '«Datu nepietiek», šiem vārdiem. Skaitlis netiek paziņots.')],
            [x('When this changes', 'Когда это изменится', 'Kad tas mainīsies'), x('After the first action a service confirms', 'После первого действия, которое подтвердит сервис', 'Pēc pirmās darbības, ko apstiprina pakalpojums')],
            [x('What it does not decide', 'Чего это не решает', 'Ko tas neizlemj'), x('Admission. Each service applies its own rules to a new agent.', 'Допуск. Каждый сервис применяет к новому агенту свои правила.', 'Pielaidi. Katrs pakalpojums jaunam aģentam piemēro savus noteikumus.')],
          ],
        },
      ],
      acts: { agents: { text: x('Open your agents', 'Открыть агентов', 'Atvērt aģentus'), kind: 'quiet' }, back: t.backCard },
    }),
    'reason-visible': () => ({
      title: x('Why the hotel refused', 'Почему отель отказал', 'Kāpēc viesnīca atteica'),
      crumb: agent.name,
      lead: x(
        `${hotel.name} denied a reservation of ${stay} without prepayment on ${denied}. One fact decided it, and you may dispute that fact.`,
        `${hotel.name} отклонил бронирование на ${stay} без предоплаты ${denied}. Решил один факт, и его можно оспорить.`,
        `${hotel.name} noraidīja rezervāciju par ${stay} bez priekšapmaksas ${denied}. To izšķīra viens fakts, un to varat apstrīdēt.`,
      ),
      marks: [
        [t.decision, main(x('Denied', 'Отказано', 'Atteikts'), 'over')],
        [x('Deciding fact', 'Решающий факт', 'Izšķirošais fakts'), ring(x('1 incident in 30 days', '1 инцидент за 30 дней', '1 incidents 30 dienās'), 'alert')],
        [x('Overall score', 'Общий балл', 'Kopējais vērtējums'), t.none],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('Facts the hotel read, in the order of its rules', 'Факты, которые прочитал отель, в порядке его правил', 'Fakti, ko viesnīca nolasīja, tās noteikumu secībā'),
          head: [x('Fact', 'Факт', 'Fakts'), t.source, t.checked, x('Effect', 'Влияние', 'Ietekme')],
          rows: [
            { cells: [x('Authority not revoked', 'Полномочие не отозвано', 'Pilnvara nav atsaukta'), 'PactLatch', denied, x('Did not decide', 'Не повлиял', 'Neizšķīra')] },
            { cells: [x('Owner confirmed', 'Владелец подтверждён', 'Īpašnieks apstiprināts'), 'PactLatch', on(3, 'nov', 2026), x('Did not decide', 'Не повлиял', 'Neizšķīra')] },
            { cells: [x('Version 2.1 declared, not verified', 'Версия 2.1 заявлена, не проверена', 'Versija 2.1 deklarēta, nav pārbaudīta'), PEOPLE.owner, { text: x('Never', 'Никогда', 'Nekad'), note: x(`declared ${on(14, 'dec', 2026)}`, `заявлена ${on(14, 'dec', 2026)}`, `deklarēta ${on(14, 'dec', 2026)}`) }, x('Alone it asks for extra consent', 'Сам по себе требует дополнительного согласия', 'Viens pats prasa papildu piekrišanu')] },
            { cells: [{ text: x('1 incident: three requests for one stay', '1 инцидент: три запроса на одно проживание', '1 incidents: trīs pieprasījumi par vienu uzturēšanos'), note: APPEAL.incident }, hotel.name, incidentDay, ring(x('Decided: deny', 'Решил: отказ', 'Izšķīra: atteikt'), 'alert')] },
            { cells: [x('3 confirmed actions', '3 подтверждённых действия', '3 apstiprinātas darbības'), hotel.name, on(20, 'dec', 2026), x('Read last. A good history widens nothing.', 'Читается последним. Хорошая история ничего не расширяет.', 'Lasa pēdējo. Laba vēsture neko nepaplašina.')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('You may', 'Вам доступно', 'Jūs drīkstat'), x('Dispute the incident. If it is corrected, the window is counted again and a new request is decided on the new facts.', 'Оспорить инцидент. Если его исправят, окно пересчитают, а новый запрос решат по новым фактам.', 'Apstrīdēt incidentu. Ja to izlabos, logu pārrēķinās, un jaunu pieprasījumu izlems pēc jaunajiem faktiem.')],
            [x('Nothing was charged', 'Ничего не списано', 'Nekas nav iekasēts'), x('A denied request runs nothing at the hotel. A stay that is paid ahead is not affected.', 'Отклонённый запрос ничего не запускает в отеле. Проживания с предоплатой это не касается.', 'Noraidīts pieprasījums viesnīcā neko neizpilda. Uz priekšapmaksātu uzturēšanos tas neattiecas.')],
          ],
        },
      ],
      acts: { dispute: { text: x('Dispute the incident', 'Оспорить инцидент', 'Apstrīdēt incidentu'), kind: 'primary' }, versions: x('Versions of Atlas', 'Версии Atlas', 'Atlas versijas'), back: t.backCard },
    }),
    'deny-wins': () => ({
      title: x('Revoked: history changes nothing', 'Отозван: история ничего не меняет', 'Atsaukts: vēsture neko nemaina'),
      crumb: agent.name,
      lead: x(
        `Atlas was revoked on ${on(30, 'dec', 2026, '12:00')}. A revocation is read before any history, so ${forum.name} denies every new request.`,
        `Atlas отозван ${on(30, 'dec', 2026, '12:00')}. Отзыв читается раньше любой истории, поэтому ${forum.name} отклоняет каждый новый запрос.`,
        `Atlas atsaukts ${on(30, 'dec', 2026, '12:00')}. Atsaukumu nolasa pirms jebkuras vēstures, tāpēc ${forum.name} noraida katru jaunu pieprasījumu.`,
      ),
      marks: [
        [x('Authority', 'Полномочие', 'Pilnvara'), ring(x('Revoked', 'Отозвано', 'Atsaukta'), 'over')],
        [x('History at the forum', 'История на форуме', 'Vēsture forumā'), ring(x('14 confirmed, 0 incidents', '14 подтверждено, 0 инцидентов', '14 apstiprinātas, 0 incidentu'), 'held')],
        [t.decision, main(x('Denied', 'Отказано', 'Atteikts'), 'over')],
      ],
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('Explicit denials and revocation', 'Явные запреты и отзыв', 'Tiešie aizliegumi un atsaukums'), status: ring(x('Denied here', 'Отказ на этом шаге', 'Atteikts šajā solī'), 'over'), by: PEOPLE.owner, rows: [[x('Revision', 'Ревизия', 'Revīzija'), String(REVOCATION.revision)], [x('Verified at the forum', 'Проверено на форуме', 'Pārbaudīts forumā'), on(30, 'dec', 2026, '12:01')]] },
            { title: x('Missing proof', 'Отсутствующие доказательства', 'Trūkstoši pierādījumi'), status: x('Not reached', 'Не дошло', 'Nav sasniegts') },
            { title: x('Limits and context', 'Ограничения и контекст', 'Ierobežojumi un konteksts'), status: x('Not reached', 'Не дошло', 'Nav sasniegts') },
            { title: x('History', 'История', 'Vēsture'), status: x('Not reached', 'Не дошло', 'Nav sasniegts'), note: x('It is read last and can only narrow a right.', 'Она читается последней и может только сузить право.', 'To lasa pēdējo, un tā var tiesības tikai sašaurināt.') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('To reproduce the denial', 'Чтобы воспроизвести отказ', 'Lai atkārtotu atteikumu'), x(`Rules of the forum, revision ${REVOCATION.revision} of the authority, the time of the request`, `Правила форума, ревизия полномочия ${REVOCATION.revision}, время запроса`, `Foruma noteikumi, pilnvaras ${REVOCATION.revision}. revīzija, pieprasījuma laiks`)],
            [x('The same facts', 'Те же факты', 'Tie paši fakti'), x('Give the same denial at any later time', 'Дают тот же отказ в любой момент позже', 'Dod to pašu atteikumu jebkurā vēlākā brīdī')],
          ],
        },
        t.demo,
      ],
      acts: { revocation: { text: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukumu'), kind: 'primary' }, back: t.backCard },
    }),
    corrected: () => ({
      title: x('The incident was corrected', 'Инцидент исправлен', 'Incidents ir izlabots'),
      crumb: agent.name,
      lead: x(
        `${hotel.name} changed the cause of the incident of ${on(22, 'dec', 2026)} to a fault of its own system. The window was counted again, and the earlier record is kept.`,
        `${hotel.name} изменил причину инцидента от ${on(22, 'dec', 2026)}: это сбой его собственной системы. Окно пересчитано, прежняя запись сохранена.`,
        `${hotel.name} mainīja ${on(22, 'dec', 2026)} incidenta cēloni: tā bija paša sistēmas kļūme. Logs ir pārrēķināts, un agrākais ieraksts ir saglabāts.`,
      ),
      blocks: [
        {
          kind: 'compare',
          caption: x('The earlier record and its correction', 'Прежняя запись и её исправление', 'Agrākais ieraksts un tā labojums'),
          cols: [x('Earlier record', 'Прежняя запись', 'Agrākais ieraksts'), x('Correction, in force', 'Исправление, действует', 'Labojums, spēkā')],
          same: x('Unchanged', 'Без изменений', 'Nemainās'),
          rows: [
            { term: x('Record', 'Запись', 'Ieraksts'), a: id(APPEAL.incident), b: { text: APPEAL.correction, code: true, note: x(`points to ${APPEAL.incident}`, `ссылается на ${APPEAL.incident}`, `norāda uz ${APPEAL.incident}`) }, changed: true },
            { term: x('Cause', 'Причина', 'Cēlonis'), a: x(`Repeated requests of ${hotel.link}`, `Повторные запросы ${hotel.link}`, `Atkārtoti ${hotel.link} pieprasījumi`), b: x('A timeout of the booking system', 'Тайм-аут системы бронирования', 'Rezervāciju sistēmas noildze'), changed: true },
            { term: x('Counted against', 'Кому засчитан', 'Kam pieskaitīts'), a: x('The agent', 'Агенту', 'Aģentam'), b: x('The provider', 'Провайдеру', 'Pakalpojuma sniedzējam'), changed: true },
            { term: x('Incidents in the window', 'Инцидентов в окне', 'Incidenti logā'), a: '1', b: '0', changed: true },
            { term: x('Event', 'Событие', 'Notikums'), both: { text: APPEAL.event, code: true, note: x('delivered twice, counted once', 'доставлено дважды, учтено один раз', 'piegādāts divreiz, skaitīts vienreiz') } },
          ],
        },
        historyHead,
        history({ text: '0', note: x('1 before the correction', '1 до исправления', '1 pirms labojuma') }, '1'),
        {
          kind: 'facts',
          rows: [
            [x('Counted again', 'Пересчитано', 'Pārrēķināts'), on(30, 'dec', 2026, '10:15')],
            [x('Earlier decisions', 'Прежние решения', 'Agrākie lēmumi'), x(`The denial of ${denied} stays as it was decided, with the facts it had`, `Отказ от ${denied} остаётся таким, каким был принят, с фактами на тот момент`, `${denied} atteikums paliek tāds, kāds pieņemts, ar tā brīža faktiem`)],
          ],
        },
        t.demo,
      ],
      acts: { history: { text: x('History of the recalculation', 'История пересчёта', 'Pārrēķina vēsture'), kind: 'quiet' }, back: t.backCard },
    }),
    'other-context': () => ({
      title: x('What a new service counts', 'Что учитывает новый сервис', 'Ko skaita jauns pakalpojums'),
      crumb: agent.name,
      lead: x(
        `${airline.name} knows Atlas as ${airline.link}. It counts what it observed itself and the facts with an open source; what other services recorded stays with them.`,
        `${airline.name} знает Atlas как ${airline.link}. Он учитывает собственные наблюдения и факты с открытым источником; записи других сервисов остаются у них.`,
        `${airline.name} pazīst Atlas kā ${airline.link}. Tas skaita paša novēroto un faktus ar atklātu avotu; citu pakalpojumu ieraksti paliek pie tiem.`,
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x(`Counted at ${airline.name}`, `Учитывается в ${airline.name}`, `Skaita ${airline.name}`),
              rows: [
                [t.owner, [t.lv.verified, { text: 'PactLatch', note: x('56 days ago', '56 дней назад', 'pirms 56 dienām') }]],
                [t.publisher, [t.lv.verified, { text: x('DNS record', 'Запись DNS', 'DNS ieraksts'), note: x('4 h 30 min ago', '4 ч 30 мин назад', 'pirms 4 h 30 min') }]],
                [x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), [t.lv.declared, { text: PEOPLE.owner, note: x('15 days ago', '15 дней назад', 'pirms 15 dienām') }]],
                [x('Its own history', 'Собственная история', 'Paša vēsture'), ring(x('Not enough data', 'Данных недостаточно', 'Datu nepietiek'), 'open')],
              ],
            },
            {
              title: x('Not counted there', 'Там не учитывается', 'Tur netiek skaitīts'),
              rows: [
                [forum.name, { text: x('14 actions, private to the forum', '14 действий, закрыты для других', '14 darbības, pieejamas tikai forumam'), withheld: true }],
                [hotel.name, { text: x('3 actions and 1 incident, private to the hotel', '3 действия и 1 инцидент, закрыты для других', '3 darbības un 1 incidents, pieejami tikai viesnīcai'), withheld: true }],
                [shop.name, { text: x('Not known, and private to the shop', 'Неизвестно и закрыто для других', 'Nav zināms un pieejams tikai veikalam'), withheld: true }],
                [x('Ratings from elsewhere', 'Чужие рейтинги', 'Sveši vērtējumi'), { text: x('Not imported', 'Не импортируются', 'Netiek importēti'), withheld: true }],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('A new version', 'Новая версия', 'Jauna versija'), x('Starts its own count. What version 2.0 did stays under 2.0.', 'Начинает собственный счёт. Сделанное версией 2.0 остаётся за версией 2.0.', 'Sāk savu skaitu. Versijas 2.0 paveiktais paliek pie versijas 2.0.')],
            [x('You see all of it', 'Вы видите всё', 'Jūs redzat visu'), x('Because all four connections are yours. No service sees another.', 'Потому что все четыре подключения ваши. Сервисы друг друга не видят.', 'Jo visi četri savienojumi ir jūsu. Pakalpojumi cits citu neredz.')],
          ],
        },
        t.demo,
      ],
      acts: { connections: { text: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), kind: 'quiet' }, back: t.backCard },
    }),
    'issuer-stale': () => ({
      title: x('Issuer status is stale', 'Статус эмитента устарел', 'Emitenta statuss ir novecojis'),
      crumb: agent.name,
      lead: x(
        `${hotel.name} last read the status of ${ISSUER} on ${on(28, 'dec', 2026, '09:40')}. Its limit is 24 hours, so it admits no new reservation of Atlas until it reads again.`,
        `${hotel.name} последний раз читал статус ${ISSUER} ${on(28, 'dec', 2026, '09:40')}. Его предел — 24 часа, поэтому новые бронирования Atlas он не допускает, пока не прочитает статус заново.`,
        `${hotel.name} pēdējo reizi nolasīja ${ISSUER} statusu ${on(28, 'dec', 2026, '09:40')}. Tās robeža ir 24 stundas, tāpēc jaunas Atlas rezervācijas tā nepielaiž, līdz nolasa statusu no jauna.`,
      ),
      marks: [
        [x('Last read', 'Последнее чтение', 'Pēdējā nolasīšana'), on(28, 'dec', 2026, '09:40')],
        [x('Age', 'Давность', 'Vecums'), ring(x('28 h 30 min', '28 ч 30 мин', '28 h 30 min'), 'alert')],
        [x('Limit', 'Предел', 'Robeža'), x('24 hours', '24 часа', '24 stundas')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Stopped', 'Остановлено', 'Apturēts'), ring(x('New sensitive admissions', 'Новые чувствительные допуски', 'Jaunas sensitīvas pielaides'), 'over')],
            [x('Keeps working', 'Продолжает работать', 'Turpina darboties'), x('What was already done, and its receipts', 'Уже сделанное и квитанции по нему', 'Jau paveiktais un tā kvītis')],
            [x('Check needed', 'Нужная проверка', 'Vajadzīgā pārbaude'), x('A fresh read of the issuer’s metadata and status by the hotel', 'Свежее чтение метаданных и статуса эмитента самим отелем', 'Viesnīcai no jauna jānolasa emitenta metadati un statuss')],
            [x('The list of issuers', 'Список эмитентов', 'Emitentu saraksts'), x(`Kept by ${ORG.name}, which connected the hotel`, `Ведёт ${ORG.name}: она подключила отель`, `Uztur ${ORG.name}, kas pievienoja viesnīcu`)],
            [x('The identity itself', 'Сама идентичность', 'Pati identitāte'), x('Unchanged. Staleness says nothing against Atlas.', 'Не изменилась. Устаревание ничего не говорит против Atlas.', 'Nav mainījusies. Novecošana neko nesaka pret Atlas.')],
          ],
        },
      ],
      acts: { open: { text: x('Open the verifier’s issuers', 'К эмитентам проверяющего', 'Pārbaudītāja emitenti'), kind: 'quiet' }, back: t.backCard },
    }),
    empty: () => ({
      title: x('Trust', 'Доверие', 'Uzticamība'),
      blocks: [
        {
          kind: 'empty',
          title: x('No facts yet', 'Фактов пока нет', 'Faktu vēl nav'),
          text: x(
            'This page lists what is known about each of your agents, fact by fact, with the source and age of each. The first fact appears when you register an agent and confirm that you own it.',
            'Здесь по одному перечислено, что известно о каждом вашем агенте, с источником и давностью каждого факта. Первый факт появится, когда вы зарегистрируете агента и подтвердите владение.',
            'Šeit pa vienam uzskaitīts, kas zināms par katru jūsu aģentu, ar katra fakta avotu un vecumu. Pirmais fakts parādīsies, kad reģistrēsiet aģentu un apstiprināsiet īpašumtiesības.',
          ),
        },
      ],
      acts: { register: { text: x('Register an agent', 'Зарегистрировать агента', 'Reģistrēt aģentu'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const policy: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const frame = orgFrame();
  const title = x('Admission rules', 'Правила допуска', 'Uzņemšanas noteikumi');
  const v = (n: number) => x(`Version ${n}`, `Версия ${n}`, `${n}. versija`);
  const backRules = { text: x('Back to the rules', 'К правилам', 'Atpakaļ pie noteikumiem'), kind: 'quiet' as const };
  const unchanged = x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās');
  const stores = SERVICES.stores.name;
  const asked = on(29, 'dec', 2026, '13:52');
  const ledger: Cell = { text: 'Ledger', note: x(`service agent of ${ORG.name}`, `служебный агент ${ORG.name}`, `${ORG.name} dienesta aģents`) };
  const request: Rows = [
    [x('Asks to', 'Просит', 'Lūdz'), x(`Reserve one laptop at ${stores}`, `Забронировать один ноутбук в ${stores}`, `Rezervēt vienu klēpjdatoru pakalpojumā ${stores}`)],
    [x('Rule', 'Правило', 'Noteikums'), x('Rule 5: the first sensitive action here', 'Правило 5: первое чувствительное действие здесь', '5. noteikums: pirmā sensitīvā darbība šeit')],
    [x('Facts it read', 'Прочитанные факты', 'Nolasītie fakti'), x('The owner is confirmed, the key is proven, no earlier reservation here', 'Владелец подтверждён, ключ подтверждён, бронирований здесь ещё не было', 'Īpašnieks apstiprināts, atslēga pierādīta, rezervāciju šeit vēl nav bijis')],
    [x('Its right to revoke an issue', 'Его право отзывать выдачу', 'Tā tiesības atsaukt izsniegumu'), { text: x('Suspended since 27 Dec 2026, and not part of this request', 'Приостановлено с 27 декабря 2026 и к запросу не относится', 'Apturētas kopš 2026. gada 27. decembra un uz šo pieprasījumu neattiecas') }],
  ];
  const agentName: [string, Cell] = [x('Agent', 'Агент', 'Aģents'), ledger];
  const usedBy = on(29, 'dec', 2026, '15:10');
  const why = {
    admit: x('The laptop is on the approved order of 28 Dec 2026', 'Ноутбук есть в утверждённом заказе от 28 декабря 2026', 'Klēpjdators ir 2026. gada 28. decembra apstiprinātajā pasūtījumā'),
    refuse: x('The request names nobody who receives the laptop', 'В запросе не назван получатель ноутбука', 'Pieprasījumā nav nosaukts klēpjdatora saņēmējs'),
  };
  // A decision that was taken back: the request waits as before, and what the first decision may have done is named.
  const takenBack = (head: string, lead: string, meanwhile: string): AppSpec => ({
    title: head,
    frame,
    lead,
    marks: [
      [t.decision, main(x('Withdrawn', 'Отозвано', 'Atsaukts'), 'over')],
      [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '14:14')],
      [x('Refused by itself', 'Отклонится сам', 'Pats tiks noraidīts'), on(30, 'dec', 2026, '13:52')],
    ],
    blocks: [{ kind: 'facts', rows: [agentName, ...request.slice(0, 1), [x('In between', 'За это время', 'Pa šo laiku'), meanwhile]] }],
    acts: { back: { text: x('Open the request', 'Открыть запрос', 'Atvērt pieprasījumu'), kind: 'primary' } },
  });
  const reasonField = { label: x('Reason, kept in the audit log', 'Причина, хранится в журнале аудита', 'Iemesls, glabājas audita žurnālā'), area: true };
  // The request that waits, under each of its two confirmations too. link: the name of the agent opens its page.
  const waiting = (link?: string): AppSpec => ({
      title: x('One request waits for you', 'Один запрос ждёт вас', 'Viens pieprasījums gaida jūs'),
      frame,
      lead: x(
        `Ledger asked for its first sensitive action at ${stores}, so a person decides. You may decide it; ${STAFF.operator}, who answers for Ledger, may not.`,
        `Ledger запросил первое чувствительное действие в ${stores}, поэтому решает человек. Решить можете вы; ${STAFF.operator}, которая отвечает за Ledger, не может.`,
        `Ledger lūdza savu pirmo sensitīvo darbību pakalpojumā ${stores}, tāpēc lemj cilvēks. Izlemt varat jūs; ${STAFF.operator}, kura atbild par Ledger, nevar.`,
      ),
      marks: [
        [x('Outcome so far', 'Исход сейчас', 'Iznākums pašlaik'), t.out.review],
        [x('Asked', 'Запрошено', 'Lūgts'), asked],
        [x('Refused by itself', 'Отклонится сам', 'Pats tiks noraidīts'), on(30, 'dec', 2026, '13:52')],
      ],
      blocks: [
        { kind: 'facts', rows: [link ? [x('Agent', 'Агент', 'Aģents'), { ...(ledger as { text: string; note: string }), href: link }] : agentName, ...request] },
        {
          kind: 'table',
          caption: x('Who may decide this request', 'Кто может решить этот запрос', 'Kas drīkst izlemt šo pieprasījumu'),
          head: [x('Person', 'Человек', 'Cilvēks'), x('Role', 'Роль', 'Loma'), x('May decide', 'Может решить', 'Drīkst lemt')],
          rows: [
            { cells: [{ text: PEOPLE.curator, note: x('you', 'вы', 'jūs') }, x('Administrator', 'Администратор', 'Administratore'), ring(x('Yes', 'Да', 'Jā'), 'held')] },
            { cells: [PEOPLE.admin, t.owner, ring(x('Yes', 'Да', 'Jā'), 'held')] },
            { cells: [STAFF.operator, x('Answers for Ledger', 'Отвечает за Ledger', 'Atbild par Ledger'), ring(x('No: it is her own agent', 'Нет: это её собственный агент', 'Nē: tas ir viņas pašas aģents'), 'over')] },
          ],
        },
      ],
  });
  const states: Record<string, () => AppSpec> = {
    rules: () => ({
      title,
      frame,
      lead: x(
        `${v(RULES.now)} decides which agents ${ORG.name} admits. The rules are read in this order, and each request ends in one of four outcomes.`,
        `${v(RULES.now)} определяет, каких агентов допускает ${ORG.name}. Правила читаются в этом порядке, и каждый запрос заканчивается одним из четырёх исходов.`,
        `${v(RULES.now)} nosaka, kurus aģentus ${ORG.name} pielaiž. Noteikumus lasa šādā secībā, un katrs pieprasījums beidzas ar vienu no četriem iznākumiem.`,
      ),
      marks: [
        [x('Deny', 'Запретить', 'Aizliegt'), ring(x('3 rules, read first', '3 правила, читаются первыми', '3 noteikumi, lasa pirmos'), 'over')],
        [x('Extra consent', 'Дополнительное согласие', 'Papildu piekrišana'), ring(x('1 rule', '1 правило', '1 noteikums'), 'open')],
        [x('Manual review', 'Ручная проверка', 'Manuāla pārbaude'), ring(x('1 rule', '1 правило', '1 noteikums'), 'alert')],
        [x('Allow', 'Разрешить', 'Atļaut'), ring(x('2 rules', '2 правила', '2 noteikumi'), 'held')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x(`Rules of version ${RULES.now}, in the order they are read`, `Правила версии ${RULES.now} в порядке чтения`, `${RULES.now}. versijas noteikumi lasīšanas secībā`),
          head: [x('No.', '№', 'Nr.'), x('When', 'Когда', 'Kad'), x('Fact it reads', 'Какой факт читает', 'Kuru faktu lasa'), x('Outcome', 'Исход', 'Iznākums')],
          rows: [
            { cells: ['1', x('The authority is revoked or the agent is paused', 'Полномочие отозвано или агент приостановлен', 'Pilnvara ir atsaukta vai aģents ir apturēts'), x('Status of the grant', 'Статус поручения', 'Pilnvarojuma statuss'), t.out.deny] },
            { cells: ['2', x('The issuer is not trusted, suspended, or stale past 24 hours', 'Эмитент не доверенный, приостановлен или устарел более чем на 24 часа', 'Emitents nav uzticams, ir apturēts vai novecojis vairāk par 24 stundām'), x('List of issuers', 'Список эмитентов', 'Emitentu saraksts'), t.out.deny] },
            { cells: ['3', x('A required proof is missing', 'Нет обязательного доказательства', 'Trūkst obligāta pierādījuma'), x('Owner, key of the installation', 'Владелец, ключ установки', 'Īpašnieks, instalācijas atslēga'), t.out.deny] },
            { cells: ['4', x('The publisher’s domain is not confirmed and the action writes', 'Домен издателя не подтверждён, а действие пишет', 'Izdevēja domēns nav apstiprināts, un darbība raksta'), x('Publisher', 'Издатель', 'Izdevējs'), t.out.consent] },
            { cells: ['5', x('The first sensitive action of this agent here', 'Первое чувствительное действие этого агента здесь', 'Šī aģenta pirmā sensitīvā darbība šeit'), x('Local history', 'Местная история', 'Vietējā vēsture'), t.out.review] },
            { cells: ['6', x('The request is inside the limits of its grant', 'Запрос укладывается в пределы поручения', 'Pieprasījums iekļaujas pilnvarojuma robežās'), x('Grant', 'Поручение', 'Pilnvarojums'), t.out.allow] },
            { cells: ['7', x('Reading inside the granted scope', 'Чтение в выданной области', 'Lasīšana piešķirtajā tvērumā'), x('Grant', 'Поручение', 'Pilnvarojums'), t.out.allow] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Nothing matched', 'Ничего не совпало', 'Nekas neatbilda'), x('Denied: a right that was not granted does not exist', 'Отказ: невыданного права не существует', 'Atteikts: nepiešķirtas tiesības nepastāv')],
            [x('History', 'История', 'Vēsture'), x('Read last. It can narrow a right and never widens one.', 'Читается последней. Может сузить право и никогда его не расширяет.', 'Lasa pēdējo. Tā var tiesības sašaurināt un nekad nepaplašina.')],
            [x('In force since', 'Действует с', 'Spēkā kopš'), on(1, 'dec', 2026)],
            [x('Author', 'Автор', 'Autors'), { text: PEOPLE.curator, part: true }],
            [x('Approved by', 'Утвердил', 'Apstiprināja'), PEOPLE.admin],
            [x('Codes in the API', 'Коды в API', 'Kodi API'), id('allow, step_up, manual_review, deny')],
            [x('Draft', 'Черновик', 'Melnraksts'), x(`${v(RULES.draft)}: two more rules, not in force`, `${v(RULES.draft)}: ещё два правила, не действует`, `${v(RULES.draft)}: vēl divi noteikumi, nav spēkā`)],
          ],
        },
      ],
      acts: {
        simulate: { text: x(`Simulate version ${RULES.draft}`, `Смоделировать версию ${RULES.draft}`, `Simulēt ${RULES.draft}. versiju`), kind: 'primary' },
        compare: x('Compare the versions', 'Сравнить версии', 'Salīdzināt versijas'),
        review: x('1 request waits for a person', '1 запрос ждёт человека', '1 pieprasījums gaida cilvēku'),
        issuers: x('Trusted issuers', 'Доверенные эмитенты', 'Uzticamie emitenti'),
      },
    }),
    simulate: () => ({
      title: x(`Version ${RULES.draft} against version ${RULES.now}`, `Версия ${RULES.draft} против версии ${RULES.now}`, `${RULES.draft}. versija pret ${RULES.now}. versiju`),
      frame,
      lead: x(
        `${REPLAY.covered} of ${REPLAY.total} synthetic requests were decided under both versions. ${REPLAY.toConsent + REPLAY.toReview} that were allowed would now need a person.`,
        `${REPLAY.covered} из ${REPLAY.total} синтетических запросов решены по обеим версиям. ${REPLAY.toConsent + REPLAY.toReview} из разрешённых теперь потребовали бы человека.`,
        `${REPLAY.covered} no ${REPLAY.total} sintētiskajiem pieprasījumiem izlemti pēc abām versijām. ${REPLAY.toConsent + REPLAY.toReview} no atļautajiem tagad prasītu cilvēku.`,
      ),
      top: [{ kind: 'notice', title: unchanged, text: x(`A simulation grants nothing and writes to no service. ${v(RULES.now)} is still in force.`, `Симуляция ничего не выдаёт и ничего не пишет ни в один сервис. ${v(RULES.now)} по-прежнему действует.`, `Simulācija neko nepiešķir un neraksta nevienā pakalpojumā. ${v(RULES.now)} joprojām ir spēkā.`) }],
      blocks: [
        {
          kind: 'table',
          caption: x(`The four outcomes for ${REPLAY.total} requests`, `Четыре исхода для ${REPLAY.total} запросов`, `Četri iznākumi ${REPLAY.total} pieprasījumiem`),
          head: [x('Outcome', 'Исход', 'Iznākums'), v(RULES.now), v(RULES.draft), x('What moved', 'Что изменилось', 'Kas mainījās')],
          num: [1, 2],
          rows: [
            { cells: [t.out.allow, String(REPLAY.stayAllowed + REPLAY.toConsent + REPLAY.toReview), String(REPLAY.stayAllowed), x(`${REPLAY.stayAllowed} stay allowed`, `${REPLAY.stayAllowed} остаются разрешёнными`, `${REPLAY.stayAllowed} paliek atļauti`)] },
            { cells: [t.out.consent, '0', String(REPLAY.toConsent), x(`${REPLAY.toConsent} came from allowed: the version is not verified`, `${REPLAY.toConsent} перешли из разрешённых: версия не проверена`, `${REPLAY.toConsent} nāca no atļautajiem: versija nav pārbaudīta`)] },
            { cells: [t.out.review, '0', String(REPLAY.toReview), x(`${REPLAY.toReview} came from allowed: an open incident`, `${REPLAY.toReview} перешли из разрешённых: открытый инцидент`, `${REPLAY.toReview} nāca no atļautajiem: atvērts incidents`)] },
            { cells: [t.out.deny, String(REPLAY.stayDenied), String(REPLAY.stayDenied), x(`${REPLAY.stayDenied} stay denied`, `${REPLAY.stayDenied} остаются запрещёнными`, `${REPLAY.stayDenied} paliek aizliegti`)] },
            { cells: [x('Not enough facts', 'Недостаточно фактов', 'Nepietiek faktu'), String(REPLAY.noFacts), String(REPLAY.noFacts), x('No decision under either version', 'Нет решения ни по одной версии', 'Nav lēmuma ne pēc vienas versijas')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Coverage', 'Охват', 'Pārklājums'), x(`${REPLAY.covered} of ${REPLAY.total}: both decisions are known`, `${REPLAY.covered} из ${REPLAY.total}: известны оба решения`, `${REPLAY.covered} no ${REPLAY.total}: zināmi abi lēmumi`)],
            [x('Missing in the other 10', 'Чего нет в остальных 10', 'Kā trūkst pārējos 10'), x('The status of the grant, which rule 1 reads', 'Статуса поручения, который читает правило 1', 'Pilnvarojuma statusa, ko lasa 1. noteikums')],
            [x('Sample', 'Выборка', 'Izlase'), x('Synthetic, no real request and no personal data', 'Синтетическая, без реальных запросов и личных данных', 'Sintētiska, bez īstiem pieprasījumiem un personas datiem')],
            [x('To put version 4 in force', 'Чтобы ввести версию 4', 'Lai ieviestu 4. versiju'), x('A separate approval by a second person', 'Отдельное согласование вторым человеком', 'Atsevišķa otra cilvēka saskaņošana')],
          ],
        },
        t.demo,
      ],
      // The full report of D16 is about another policy of the same organization, so the button names that policy.
      acts: { 'open-report': { text: x('Report on Travel and stores', 'Отчёт по Travel and stores', 'Travel and stores pārskats'), kind: 'quiet' }, compare: { text: x('Rules that differ', 'Различающиеся правила', 'Atšķirīgie noteikumi'), kind: 'primary' }, back: backRules },
    }),
    compare: () => ({
      title: x('Two rules differ', 'Различаются два правила', 'Atšķiras divi noteikumi'),
      frame,
      lead: x(
        `${v(RULES.draft)} adds two rules, and both send a request to a person. No rule became wider.`,
        `${v(RULES.draft)} добавляет два правила, и оба передают запрос человеку. Ни одно правило не стало шире.`,
        `${v(RULES.draft)} pievieno divus noteikumus, un abi nodod pieprasījumu cilvēkam. Neviens noteikums nav kļuvis plašāks.`,
      ),
      top: [{ kind: 'notice', title: unchanged, text: x('This is a comparison. The draft is not in force.', 'Это сравнение. Черновик не действует.', 'Šis ir salīdzinājums. Melnraksts nav spēkā.') }],
      blocks: [
        {
          kind: 'compare',
          caption: x(`Version ${RULES.now} against version ${RULES.draft}, rule by rule`, `Версия ${RULES.now} и версия ${RULES.draft}, правило за правилом`, `${RULES.now}. versija pret ${RULES.draft}. versiju, noteikums pēc noteikuma`),
          cols: [x(`Version ${RULES.now}, in force`, `Версия ${RULES.now}, действует`, `${RULES.now}. versija, spēkā`), x(`Version ${RULES.draft}, draft`, `Версия ${RULES.draft}, черновик`, `${RULES.draft}. versija, melnraksts`)],
          same: x('Unchanged', 'Без изменений', 'Nemainās'),
          rows: [
            { term: x('The version is not verified and the action writes', 'Версия не проверена, а действие пишет', 'Versija nav pārbaudīta, un darbība raksta'), a: t.out.allow, b: t.out.consent, changed: true, why: x('A declared version is not a verified one', 'Заявленная версия — не проверенная', 'Deklarēta versija nav pārbaudīta versija') },
            { term: x('An open incident in the last 30 days', 'Открытый инцидент за последние 30 дней', 'Atvērts incidents pēdējās 30 dienās'), a: t.out.allow, b: t.out.review, changed: true, why: x('A person looks before the agent writes again', 'Человек смотрит до того, как агент снова пишет', 'Cilvēks apskata, pirms aģents atkal raksta') },
            { term: x('Revoked, paused, untrusted issuer, missing proof', 'Отзыв, пауза, недоверенный эмитент, нет доказательства', 'Atsaukts, apturēts, neuzticams emitents, trūkst pierādījuma'), both: t.out.deny },
            { term: x('The publisher’s domain is not confirmed, the action writes', 'Домен издателя не подтверждён, действие пишет', 'Izdevēja domēns nav apstiprināts, darbība raksta'), both: t.out.consent },
            { term: x('The first sensitive action here', 'Первое чувствительное действие здесь', 'Pirmā sensitīvā darbība šeit'), both: t.out.review },
            { term: x('Inside the limits of the grant', 'В пределах поручения', 'Pilnvarojuma robežās'), both: t.out.allow },
            { term: x('A good history', 'Хорошая история', 'Laba vēsture'), both: x('Widens nothing', 'Ничего не расширяет', 'Neko nepaplašina') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Author of the draft', 'Автор черновика', 'Melnraksta autors'), PEOPLE.curator],
            [x('May approve it', 'Может утвердить', 'Drīkst apstiprināt'), x(`${PEOPLE.admin}. The author cannot approve her own change.`, `${PEOPLE.admin}. Автор не может утвердить собственное изменение.`, `${PEOPLE.admin}. Autore nevar apstiprināt pati savu izmaiņu.`)],
          ],
        },
      ],
      acts: { simulate: x('Open the simulation', 'Открыть симуляцию', 'Atvērt simulāciju'), approval: x('Who approves the draft', 'Кто утверждает черновик', 'Kas apstiprina melnrakstu'), back: backRules },
    }),
    'manual-review': () => ({
      ...waiting(w.to('agent')),
      acts: {
        admit: { text: x('Admit this request once', 'Допустить запрос один раз', 'Pielaist šoreiz'), kind: 'primary', says: x('One laptop is held, this time only. You give a reason next.', 'Один ноутбук будет отложен, только сейчас. Причину укажете дальше.', 'Viens klēpjdators tiek rezervēts, tikai šoreiz. Iemeslu norādīsiet tālāk.') },
        refuse: { text: x('Refuse the request', 'Отклонить запрос', 'Noraidīt pieprasījumu'), says: x('Nothing is reserved. You give a reason next, and Ledger gets it.', 'Ничего не бронируется. Причину укажете дальше, её получит Ledger.', 'Nekas netiek rezervēts. Iemeslu norādīsiet tālāk, un Ledger to saņems.') },
        back: { text: x('Decide later', 'Решить позже', 'Izlemt vēlāk'), says: x('The request keeps waiting until its term.', 'Запрос продолжает ждать до своего срока.', 'Pieprasījums turpina gaidīt līdz termiņam.') },
      },
    }),
    'admit-confirm': () => ({
      ...waiting(),
      dialog: {
        title: x('Admit this one request?', 'Допустить этот один запрос?', 'Pielaist šo vienu pieprasījumu?'),
        ends: [
          [x('Ledger may', 'Ledger сможет', 'Ledger drīkstēs'), x(`Reserve one laptop at ${stores}, by ${usedBy}`, `Забронировать один ноутбук в ${stores}, до ${usedBy}`, `Rezervēt vienu klēpjdatoru pakalpojumā ${stores}, līdz ${on(29, 'dec', 2026, '15:10', true)}`)],
          [x('Revoke an issue', 'Отзывать выдачу', 'Atsaukt izsniegumu'), x('Stays suspended', 'Остаётся приостановленным', 'Paliek apturēts')],
          [x('The next sensitive action', 'Следующее чувствительное действие', 'Nākamā sensitīvā darbība'), x('Is read by the rules again', 'Снова решают правила', 'Atkal izlemj noteikumi')],
        ],
        field: reasonField,
      },
      acts: {
        confirm: { text: x('Admit it once', 'Допустить один раз', 'Pielaist vienreiz'), kind: 'primary' },
        cancel: { text: x('Go back', 'Вернуться', 'Atgriezties'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': t.noReply },
    }),
    'admit-not-sent': () =>
      undecided(locale, w.pair, { frame }, x('Admit the request of Ledger once', 'Допустить запрос Ledger один раз', 'Pielaist Ledger pieprasījumu vienreiz'), why.admit, x(`Ledger may reserve one laptop at ${stores}, by ${usedBy}`, `Ledger может забронировать один ноутбук в ${stores}, до ${usedBy}`, `Ledger drīkst rezervēt vienu klēpjdatoru pakalpojumā ${stores}, līdz ${on(29, 'dec', 2026, '15:10', true)}`)),
    'admit-withdrawn': () =>
      takenBack(
        x('The admission is withdrawn', 'Допуск отозван', 'Pielaide ir atsaukta'),
        x(
          `The request waits for a decision again. If the admission had arrived, Ledger and ${stores} are told that it is withdrawn.`,
          `Запрос снова ждёт решения. Если допуск дошёл, Ledger и ${stores} узнают, что он отозван.`,
          `Pieprasījums atkal gaida lēmumu. Ja pielaide pienāca, Ledger un ${stores} uzzinās, ka tā atsaukta.`,
        ),
        x(`A laptop already reserved stays reserved until ${stores} releases it`, `Уже забронированный ноутбук остаётся за Ledger, пока ${stores} не снимет бронь`, `Jau rezervēts klēpjdators paliek rezervēts, līdz ${stores} to atbrīvo`),
      ),
    'refuse-confirm': () => ({
      ...waiting(),
      dialog: {
        title: x('Refuse this request?', 'Отклонить этот запрос?', 'Noraidīt šo pieprasījumu?'),
        ends: [
          [x('The laptop', 'Ноутбук', 'Klēpjdators'), x('Is not reserved', 'Не бронируется', 'Netiek rezervēts')],
          [x('Ledger', 'Ledger', 'Ledger'), x('Gets your reason and keeps its other rights', 'Получает вашу причину и сохраняет остальные права', 'Saņem jūsu iemeslu un saglabā pārējās tiesības')],
        ],
        field: { label: x('Reason, sent to Ledger', 'Причина, её получит Ledger', 'Iemesls, to saņems Ledger'), area: true },
      },
      acts: {
        confirm: { text: x('Refuse the request', 'Отклонить запрос', 'Noraidīt pieprasījumu'), kind: 'ink' },
        cancel: { text: x('Go back', 'Вернуться', 'Atgriezties'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': t.noReply },
    }),
    'refuse-not-sent': () =>
      undecided(locale, w.pair, { frame }, x('Refuse the request of Ledger', 'Отклонить запрос Ledger', 'Noraidīt Ledger pieprasījumu'), why.refuse, x('Ledger has the refusal and your reason', 'Ledger получил отказ и вашу причину', 'Ledger ir saņēmis atteikumu un jūsu iemeslu')),
    'refuse-withdrawn': () =>
      takenBack(
        x('The refusal is withdrawn', 'Отказ отозван', 'Atteikums ir atsaukts'),
        x(
          'The request waits for a decision again. If the refusal had arrived, Ledger has it and is told that it is withdrawn.',
          'Запрос снова ждёт решения. Если отказ дошёл, Ledger его получил и узнает, что он отозван.',
          'Pieprasījums atkal gaida lēmumu. Ja atteikums pienāca, Ledger to ir saņēmis un uzzinās, ka tas atsaukts.',
        ),
        x('Ledger need not ask again: its request is the same one', 'Ledger не нужно просить заново: запрос остаётся прежним', 'Ledger nav jālūdz no jauna: pieprasījums paliek tas pats'),
      ),
    'manual-admitted': () => ({
      title: x('Admitted once', 'Допущено один раз', 'Pielaists vienreiz'),
      frame,
      lead: x(
        `You admitted this one request of Ledger on ${on(29, 'dec', 2026, '14:12')}. The rule stays as it is, and so does every other right.`,
        `Вы допустили этот один запрос Ledger ${on(29, 'dec', 2026, '14:12')}. Правило осталось прежним, как и все остальные права.`,
        `Jūs pielaidāt šo vienu Ledger pieprasījumu ${on(29, 'dec', 2026, '14:12')}. Noteikums paliek, kāds bija, un tāpat visas pārējās tiesības.`,
      ),
      marks: [
        [t.decision, main(x('Admitted once', 'Допущено один раз', 'Pielaists vienreiz'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), PEOPLE.curator],
      ],
      blocks: [
        {
          kind: 'rights',
          label: x('What Ledger may do now', 'Что теперь может Ledger', 'Ko Ledger tagad drīkst'),
          items: [
            { name: x(`Reserve one laptop at ${stores}`, `Забронировать один ноутбук в ${stores}`, `Rezervēt vienu klēpjdatoru pakalpojumā ${stores}`), said: x(`Once, by ${usedBy}`, `Один раз, до ${usedBy}`, `Vienreiz, līdz ${on(29, 'dec', 2026, '15:10', true)}`) },
            { name: x('Reserve another one', 'Забронировать ещё один', 'Rezervēt vēl vienu'), said: x('Not admitted: the rules read it again', 'Не допущено: снова решают правила', 'Nav pielaists: atkal lemj noteikumi'), refused: true },
            { name: x('Revoke an issue', 'Отзывать выдачу', 'Atsaukt izsniegumu'), said: x('Suspended until it is attested', 'Приостановлено до аттестации', 'Apturēts līdz atestācijai'), refused: true },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Your reason', 'Ваша причина', 'Jūsu iemesls'), why.admit],
            [x('The action itself', 'Само действие', 'Pati darbība'), x(`Not run yet. ${stores} runs it and reports its own result.`, `Ещё не выполнено. Его выполняет ${stores} и сам сообщает результат.`, `Vēl nav izpildīta. To izpilda ${stores} un pats ziņo rezultātu.`)],
          ],
        },
      ],
      acts: { back: backRules },
    }),
    'manual-refused': () => ({
      title: x('The request was refused', 'Запрос отклонён', 'Pieprasījums ir noraidīts'),
      frame,
      lead: x(
        `You refused this request of Ledger on ${on(29, 'dec', 2026, '14:12')}. Nothing was reserved at ${stores}.`,
        `Вы отклонили этот запрос Ledger ${on(29, 'dec', 2026, '14:12')}. В ${stores} ничего не забронировано.`,
        `Jūs noraidījāt šo Ledger pieprasījumu ${on(29, 'dec', 2026, '14:12')}. Pakalpojumā ${stores} nekas nav rezervēts.`,
      ),
      marks: [
        [t.decision, main(x('Refused', 'Отклонено', 'Noraidīts'), 'over')],
        [x('Decided by', 'Решила', 'Izlēma'), PEOPLE.curator],
      ],
      blocks: [
        {
          kind: 'rights',
          label: x('What Ledger may do now', 'Что теперь может Ledger', 'Ko Ledger tagad drīkst'),
          items: [
            { name: x(`Reserve one laptop at ${stores}`, `Забронировать один ноутбук в ${stores}`, `Rezervēt vienu klēpjdatoru pakalpojumā ${stores}`), said: x('Refused', 'Отклонено', 'Noraidīts'), refused: true },
            { name: x('Its other rights', 'Остальные его права', 'Tā pārējās tiesības'), said: x('As before', 'Как раньше', 'Kā iepriekš') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Your reason, sent to Ledger', 'Ваша причина, отправлена Ledger', 'Jūsu iemesls, nosūtīts Ledger'), why.refuse],
            [x('A new request', 'Новый запрос', 'Jauns pieprasījums'), x('Is read by the rules from the start', 'Правила читают с начала', 'Noteikumi lasa no sākuma')],
          ],
        },
      ],
      acts: { back: backRules },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No rules of your own yet', 'Собственных правил пока нет', 'Savu noteikumu vēl nav'),
          text: x(
            'Admission rules decide which agents your services admit, with four outcomes: allow, extra consent, manual review and deny. Until a first version is published, the default holds: a right that was not granted is denied.',
            'Правила допуска определяют, каких агентов принимают ваши сервисы, и дают четыре исхода: разрешить, дополнительное согласие, ручная проверка и запрет. Пока первая версия не опубликована, действует правило по умолчанию: невыданное право запрещено.',
            'Uzņemšanas noteikumi nosaka, kurus aģentus jūsu pakalpojumi pielaiž, ar četriem iznākumiem: atļaut, papildu piekrišana, manuāla pārbaude un aizliegt. Kamēr pirmā versija nav publicēta, spēkā ir noklusējums: nepiešķirtas tiesības ir aizliegtas.',
          ),
        },
      ],
      acts: { services: { text: x('Open agent admission', 'Открыть приём агентов', 'Atvērt aģentu uzņemšanu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const moderation: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const frame = cloudFrame;
  const title = x('Moderation queue', 'Очередь модерации', 'Moderēšanas rinda');
  const backQueue = { text: x('Back to the queue', 'К очереди', 'Atpakaļ pie rindas'), kind: 'quiet' as const };
  const decidedAt = on(29, 'dec', 2026, '14:10');
  const claim: Rows = [
    [t.case, { text: CASES.domain, code: true, note: x(`from the confidential report ${CASES.lost}`, `по конфиденциальной жалобе ${CASES.lost}`, `no konfidenciālās sūdzības ${CASES.lost}`) }],
    [x('Claimed', 'Что заявлено', 'Kas tiek apgalvots'), x(`The publisher ${CASES.publisher} no longer controls its domain`, `Издатель ${CASES.publisher} больше не управляет своим доменом`, `Izdevējs ${CASES.publisher} vairs nepārvalda savu domēnu`)],
  ];
  const goBack = { text: x('Go back', 'Вернуться', 'Atgriezties'), kind: 'quiet' as const, focus: true };
  const sentReason = { label: x('Reason, sent to both sides', 'Причина, её получат обе стороны', 'Iemesls, to saņems abas puses'), hint: x('Do not name the complainant.', 'Не называйте жалобщика.', 'Nenosauciet sūdzētāju.'), area: true };
  // The two answers to the complaint, under the case and under its first reply.
  const answers = {
    decide: { text: x('Accept the complaint', 'Принять жалобу', 'Pieņemt sūdzību'), kind: 'primary' as const, says: x('The mark stops. You give a reason next.', 'Отметка снимается. Причину укажете дальше.', 'Atzīme tiek noņemta. Iemeslu norādīsiet tālāk.') },
    reject: { text: x('Reject the complaint', 'Отклонить жалобу', 'Noraidīt sūdzību'), says: x('Nothing changes for the publisher. You give a reason next.', 'Для издателя ничего не меняется. Причину укажете дальше.', 'Izdevējam nekas nemainās. Iemeslu norādīsiet tālāk.') },
  };
  const later = { text: x('Decide later', 'Решить позже', 'Izlemt vēlāk'), says: x('The case waits in the queue until its term.', 'Дело ждёт в очереди до своего срока.', 'Lieta gaida rindā līdz termiņam.') };
  const withSecond = x(`with ${SECOND}`, `у ${SECOND}`, `pie ${SECOND}`);
  // The case itself, the same under its form and under each confirmation.
  const theCase = (): AppSpec => ({
    title: x('A publisher lost its domain', 'Издатель утратил домен', 'Izdevējs zaudēja domēnu'),
    crumb: CASES.domain,
    frame,
    lead: x(
      `The proof that ${CASES.publisher} controls its domain is gone from DNS. Your decision either stops the publisher’s mark or leaves everything as it is.`,
      `Доказательство того, что ${CASES.publisher} управляет своим доменом, исчезло из DNS. Ваше решение либо останавливает отметку издателя, либо оставляет всё как есть.`,
      `Pierādījums, ka ${CASES.publisher} pārvalda savu domēnu, ir pazudis no DNS. Jūsu lēmums vai nu aptur izdevēja atzīmi, vai atstāj visu, kā ir.`,
    ),
    marks: [
      [x('Reply due', 'Ответ до', 'Atbilde līdz'), ring(on(29, 'dec', 2026, '17:00'), 'alert')],
      [x('Decision due', 'Решение до', 'Lēmums līdz'), on(5, 'jan', 2027)],
      [x('You', 'Вы', 'Jūs'), ring(x('Neither party', 'Не сторона дела', 'Neesat puse'), 'held')],
    ],
    blocks: [
      { kind: 'facts', rows: claim },
      {
        kind: 'table',
        caption: x('Evidence, 3 items', 'Доказательства, 3 записи', 'Pierādījumi, 3 ieraksti'),
        head: [x('Evidence', 'Доказательство', 'Pierādījums'), t.source, x('Read', 'Прочитано', 'Nolasīts'), x('Shows', 'Что показывает', 'Ko rāda')],
        rows: [
          { cells: [x('DNS TXT record', 'Запись DNS TXT', 'DNS TXT ieraksts'), x('Read by PactLatch', 'Прочитано PactLatch', 'Nolasīja PactLatch'), on(29, 'dec', 2026, '09:30'), ring(x('Absent', 'Отсутствует', 'Nav'), 'alert')] },
          { cells: [x('The same record', 'Та же запись', 'Tas pats ieraksts'), x('Read by PactLatch', 'Прочитано PactLatch', 'Nolasīja PactLatch'), on(3, 'nov', 2026), ring(x('Present', 'Присутствовала', 'Bija'), 'held')] },
          { cells: [x('Statement of the complainant', 'Заявление жалобщика', 'Sūdzētāja paziņojums'), { text: x('Not shown to the publisher', 'Издателю не показывается', 'Izdevējam netiek rādīts'), withheld: true }, on(28, 'dec', 2026, '09:30'), x('A claim, not a check', 'Утверждение, не проверка', 'Apgalvojums, nevis pārbaude')] },
        ],
      },
      {
        kind: 'pairs',
        sides: [
          {
            title: x('If you accept the complaint', 'Если принять жалобу', 'Ja sūdzību pieņem'),
            rows: [
              [x('The mark “Domain confirmed”', 'Отметка «Домен подтверждён»', 'Atzīme «Domēns apstiprināts»'), x('Stops for this publisher', 'Снимается с этого издателя', 'Šim izdevējam tiek noņemta')],
              [x('New bindings on this proof', 'Новые привязки по этому основанию', 'Jaunas piesaistes uz šī pamata'), x('Stop', 'Прекращаются', 'Tiek pārtrauktas')],
              [x('4 connections of its agents', '4 подключения его агентов', '4 tā aģentu savienojumi'), x('Keep working. Each service is told and decides for itself.', 'Продолжают работать. Каждому сервису сообщают, решает он сам.', 'Turpina darboties. Katram pakalpojumam paziņo, un tas lemj pats.')],
            ],
          },
          {
            title: x('If you reject it', 'Если отклонить', 'Ja sūdzību noraida'),
            rows: [
              [x('The publisher', 'Издатель', 'Izdevējs'), x('Nothing changes', 'Ничего не меняется', 'Nekas nemainās')],
              [x('The complainant', 'Жалобщик', 'Sūdzētājs'), x('Gets the reasons and may appeal to another moderator', 'Получает причины и может обжаловать у другого модератора', 'Saņem iemeslus un var pārsūdzēt citam moderatoram')],
            ],
          },
        ],
      },
    ],
  });
  const because = {
    accept: x(`The DNS record that proved the domain was absent when read on ${on(29, 'dec', 2026, '09:30')}.`, `Записи DNS, подтверждавшей домен, не было при чтении ${on(29, 'dec', 2026, '09:30')}.`, `DNS ieraksta, kas pierādīja domēnu, nebija, kad to nolasīja ${on(29, 'dec', 2026, '09:30')}.`),
    reject: x('One missing reading does not yet prove a lost domain. The record is read again every day.', 'Одно чтение без записи ещё не доказывает утрату домена. Запись читается заново каждый день.', 'Viena nolasīšana bez ieraksta vēl nepierāda, ka domēns zaudēts. Ierakstu nolasa no jauna katru dienu.'),
  };
  const unknownDecision = (act: string, why: string, arrived: string) => undecided(locale, w.pair, { crumb: CASES.domain, frame }, act, why, arrived);
  // The row of the lost domain follows what you did with it.
  const queue = (after?: 'replied' | 'decided'): AppSpec => {
    const lost: Row[] = after === 'decided' ? [] : [{ cells: [{ text: CASES.domain, href: w.to('open') }, { text: x('Complaint', 'Жалоба', 'Sūdzība'), note: x('a lost domain', 'утрата домена', 'zaudēts domēns') }, on(28, 'dec', 2026, '09:30'), after === 'replied' ? { text: x('Replied', 'Отвечено', 'Atbildēts'), note: on(29, 'dec', 2026, '14:10') } : { text: on(29, 'dec', 2026, '17:00'), tone: 'alert', part: true }, on(5, 'jan', 2027)] }];
    const count = after === 'decided' ? 5 : 6;
    return {
      title,
      frame,
      lead: x(
        'Registrations, directory entries, complaints and appeals. Each gets a first reply in one working day and a decision, or the reason of a delay, in five.',
        'Регистрации, записи каталога, жалобы и апелляции. По каждому делу первый ответ даётся за один рабочий день, а решение или причина задержки — за пять.',
        'Reģistrācijas, kataloga ieraksti, sūdzības un apelācijas. Katrai lietai pirmā atbilde tiek dota vienā darba dienā, bet lēmums vai kavēšanās iemesls — piecās.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x(`${count} open cases`, `Открытых дел: ${count}`, `Atvērtas lietas: ${count}`),
          head: [t.case, x('Category', 'Категория', 'Kategorija'), x('Opened', 'Открыто', 'Atvērta'), x('Next reply due', 'Следующий ответ до', 'Nākamā atbilde līdz'), x('Decision due', 'Решение до', 'Lēmums līdz')],
          rows: [
            ...lost,
            { cells: [{ text: CASES.name, note: withSecond }, { text: x('Complaint', 'Жалоба', 'Sūdzība'), note: x('a publisher’s name taken', 'присвоено имя издателя', 'piesavināts izdevēja vārds') }, on(29, 'dec', 2026, '10:15'), { text: on(30, 'dec', 2026, '10:15'), part: true }, on(6, 'jan', 2027)] },
            { cells: [{ text: CASES.entry, note: withSecond }, { text: x('Directory entry', 'Запись каталога', 'Kataloga ieraksts'), note: x('a card asks to be listed', 'карточка просит публикации', 'kartīte lūdz publicēšanu') }, on(29, 'dec', 2026, '11:05'), { text: on(30, 'dec', 2026, '11:05'), part: true }, on(6, 'jan', 2027)] },
            { cells: [{ text: CASES.mass, href: w.to('duplicates') }, { text: x('Registrations', 'Регистрации', 'Reģistrācijas'), note: x('240 in an hour, one publisher', '240 за час, один издатель', '240 stundā, viens izdevējs') }, on(29, 'dec', 2026, '11:10'), { text: on(30, 'dec', 2026, '11:10'), part: true }, on(6, 'jan', 2027)] },
            { cells: [{ text: CASES.own, href: w.to('own'), note: withSecond }, { text: x('Appeal', 'Апелляция', 'Apelācija'), note: x('against a restriction', 'на ограничение', 'par ierobežojumu') }, on(29, 'dec', 2026, '12:20'), { text: on(30, 'dec', 2026, '12:20'), part: true }, on(6, 'jan', 2027)] },
            { cells: [{ text: APPEAL.id, href: w.to('appeal') }, { text: x('Appeal', 'Апелляция', 'Apelācija'), note: x('a fact about an agent', 'факт об агенте', 'fakts par aģentu') }, on(29, 'dec', 2026, '13:05'), { text: on(30, 'dec', 2026, '13:05'), part: true }, on(6, 'jan', 2027)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Who filed a case', 'Кто подал дело', 'Kas iesniedza lietu'), x('Shown to the moderator only, never to the other side or to a service', 'Виден только модератору и никогда — другой стороне или сервису', 'Redzams tikai moderatoram, nekad otrai pusei vai pakalpojumam')],
            [x('Critical cases', 'Критичные дела', 'Kritiskas lietas'), x('Leave this queue for the incident process', 'Уходят из этой очереди в процесс инцидентов', 'No šīs rindas pāriet uz incidentu procesu')],
          ],
        },
      ],
      acts: { abuse: { text: x('Confidential reports', 'Конфиденциальные жалобы', 'Konfidenciālās sūdzības'), kind: 'quiet' } },
    };
  };
  const states: Record<string, () => AppSpec> = {
    queue: () => queue(),
    'queue-replied': () => queue('replied'),
    'queue-decided': () => queue('decided'),
    case: () => ({
      ...theCase(),
      acts: {
        ...answers,
        reply: { text: x('Send a first reply', 'Отправить первый ответ', 'Nosūtīt pirmo atbildi'), says: x('It goes to the complainant and decides nothing.', 'Его получит жалобщик. Он ничего не решает.', 'To saņems sūdzētājs. Tā neko neizlemj.') },
        back: later,
      },
    }),
    'reply-confirm': () => ({
      ...theCase(),
      dialog: {
        title: x('Send the first reply?', 'Отправить первый ответ?', 'Nosūtīt pirmo atbildi?'),
        text: x('It goes to the complainant only and decides nothing.', 'Его получит только жалобщик. Он ничего не решает.', 'To saņems tikai sūdzētājs. Tā neko neizlemj.'),
        field: { label: x('Your reply', 'Ваш ответ', 'Jūsu atbilde'), area: true },
      },
      acts: {
        confirm: { text: x('Send the reply', 'Отправить ответ', 'Nosūtīt atbildi'), kind: 'primary' },
        cancel: goBack,
      },
      events: { 'not-sent': t.noReply },
    }),
    'reply-not-sent': () => ({
      title: x('The first reply', 'Первый ответ', 'Pirmā atbilde'),
      crumb: CASES.domain,
      frame,
      top: unanswered(locale, w.pair),
      blocks: [
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'),
          fields: [
            { name: 'to', label: x('To', 'Кому', 'Kam'), readonly: true, value: x('The complainant', 'Жалобщик', 'Sūdzētājs') },
            { name: 'reply', label: x('Your reply', 'Ваш ответ', 'Jūsu atbilde'), area: true, required: true, value: x(`We have your report. The domain is being checked, and you will have a decision by ${on(5, 'jan', 2027)}.`, `Мы получили вашу жалобу. Домен проверяется, решение вы получите до ${on(5, 'jan', 2027)}.`, `Mēs saņēmām jūsu sūdzību. Domēns tiek pārbaudīts, lēmumu saņemsiet līdz ${on(5, 'jan', 2027, undefined, true)}.`) },
          ],
        },
      ],
    }),
    replied: () => ({
      title: x('The first reply is sent', 'Первый ответ отправлен', 'Pirmā atbilde ir nosūtīta'),
      crumb: CASES.domain,
      frame,
      lead: x(
        `The case stays open. The decision is due by ${on(5, 'jan', 2027)}.`,
        `Дело остаётся открытым. Решение нужно до ${on(5, 'jan', 2027)}.`,
        `Lieta paliek atvērta. Lēmums vajadzīgs līdz ${on(5, 'jan', 2027, undefined, true)}.`,
      ),
      marks: [
        [x('First reply', 'Первый ответ', 'Pirmā atbilde'), ring(x('Sent', 'Отправлен', 'Nosūtīta'), 'held')],
        [x('Sent at', 'Отправлен', 'Nosūtīta'), on(29, 'dec', 2026, '14:10')],
        [t.decision, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')],
      ],
      blocks: [{ kind: 'facts', rows: [...claim, [x('Sent to', 'Кому отправлено', 'Kam nosūtīta'), x('The complainant. The publisher was not told.', 'Жалобщику. Издателю не сообщали.', 'Sūdzētājam. Izdevējam nav paziņots.')]] }],
      acts: { ...answers, back: later },
    }),
    'decide-confirm': () => ({
      ...theCase(),
      dialog: {
        title: x('Accept the complaint?', 'Принять жалобу?', 'Pieņemt sūdzību?'),
        ends: [
          [x('The mark “Domain confirmed”', 'Отметка «Домен подтверждён»', 'Atzīme «Domēns apstiprināts»'), x(`Stops for ${CASES.publisher} at once`, `Сразу снимается с ${CASES.publisher}`, `Uzreiz tiek noņemta ${CASES.publisher}`)],
          [x('4 connections of its agents', '4 подключения его агентов', '4 tā aģentu savienojumi'), x('Keep working; each service is told', 'Продолжают работать; каждому сервису сообщают', 'Turpina darboties; katram pakalpojumam paziņo')],
          [x('Appeal', 'Апелляция', 'Apelācija'), x('Another moderator decides it', 'Её решает другой модератор', 'To izlemj cits moderators')],
        ],
        field: sentReason,
      },
      acts: { confirm: { text: answers.decide.text, kind: 'ink' }, cancel: goBack },
      events: { 'not-sent': t.noReply },
    }),
    'decide-not-sent': () => unknownDecision(answers.decide.text, because.accept, x(`The mark of ${CASES.publisher} has stopped, and both sides are told`, `Отметка ${CASES.publisher} уже снята, обеим сторонам сообщено`, `${CASES.publisher} atzīme jau ir noņemta, un abām pusēm paziņots`)),
    'reject-confirm': () => ({
      ...theCase(),
      dialog: {
        title: x('Reject the complaint?', 'Отклонить жалобу?', 'Noraidīt sūdzību?'),
        ends: [
          [x('The publisher', 'Издатель', 'Izdevējs'), x('Keeps the mark “Domain confirmed”', 'Сохраняет отметку «Домен подтверждён»', 'Saglabā atzīmi «Domēns apstiprināts»')],
          [x('The complainant', 'Жалобщик', 'Sūdzētājs'), x('May appeal to another moderator', 'Может обжаловать у другого модератора', 'Var pārsūdzēt citam moderatoram')],
        ],
        field: sentReason,
      },
      acts: { confirm: { text: answers.reject.text, kind: 'ink' }, cancel: goBack },
      events: { 'not-sent': t.noReply },
    }),
    'reject-not-sent': () => unknownDecision(answers.reject.text, because.reject, x('The complaint is closed, and both sides are told', 'Жалоба закрыта, обеим сторонам сообщено', 'Sūdzība ir slēgta, un abām pusēm paziņots')),
    'decision-withdrawn': () => ({
      title: x('Your withdrawal is recorded', 'Отзыв решения записан', 'Lēmuma atsaukums ir ierakstīts'),
      crumb: CASES.domain,
      frame,
      lead: x(
        'The case is open and waits for a decision. If the first one had arrived, both sides have it and are told that it is withdrawn.',
        'Дело открыто и ждёт решения. Если первое решение дошло, обе стороны его получили и узнают, что оно отозвано.',
        'Lieta ir atvērta un gaida lēmumu. Ja pirmais lēmums pienāca, abas puses to ir saņēmušas un uzzinās, ka tas atsaukts.',
      ),
      marks: [
        [t.decision, main(x('Withdrawn', 'Отозвано', 'Atsaukts'), 'over')],
        [x('Withdrawn at', 'Отозвано', 'Atsaukts'), on(29, 'dec', 2026, '14:12')],
        [x('Decision due', 'Решение до', 'Lēmums līdz'), on(5, 'jan', 2027)],
      ],
      blocks: [{ kind: 'facts', rows: claim }],
      acts: { back: { text: x('Open the case', 'Открыть дело', 'Atvērt lietu'), kind: 'primary' } },
    }),
    'own-case': () => ({
      title: x('You cannot decide this case', 'Это дело вам решать нельзя', 'Šo lietu jūs izlemt nevarat'),
      crumb: CASES.own,
      frame,
      lead: x(
        `It is an appeal against the restriction you placed yourself. The case was handed to ${SECOND}, who took no part in it.`,
        `Это апелляция на ограничение, которое ввели вы сами. Дело передано ${SECOND}: он в нём не участвовал.`,
        `Tā ir apelācija par ierobežojumu, ko noteicāt jūs pati. Lieta nodota ${SECOND}, kurš tajā nepiedalījās.`,
      ),
      marks: [
        [x('Your part', 'Ваша роль', 'Jūsu loma'), ring(x('Author of the decision', 'Автор решения', 'Lēmuma autore'), 'alert')],
        [x('Reviewer', 'Рассматривает', 'Izskata'), ring(SECOND, 'held')],
        [x('Reply due', 'Ответ до', 'Atbilde līdz'), on(30, 'dec', 2026, '12:20')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Disputed decision', 'Оспоренное решение', 'Apstrīdētais lēmums'), { text: x('Registrations of one organization were limited', 'Регистрации одной организации ограничены', 'Vienas organizācijas reģistrācijas ierobežotas'), note: CASES.abuse }],
            [x('Decided by', 'Кто решил', 'Kas izlēma'), { text: REVIEWER, note: x('you', 'вы', 'jūs') }],
            [x('Handed on', 'Передано', 'Nodots'), { text: on(29, 'dec', 2026, '12:20'), note: x('by the system, without a choice of yours', 'системой, без вашего выбора', 'sistēma, bez jūsu izvēles') }],
            [x('You may', 'Вам доступно', 'Jūs drīkstat'), x('Read the case', 'Читать дело', 'Lasīt lietu')],
            [x('You may not', 'Вам недоступно', 'Jūs nedrīkstat'), x('Decide, reassign or close it', 'Решить, переназначить или закрыть его', 'To izlemt, pārdalīt vai slēgt')],
            [x('The same holds', 'То же действует', 'Tas pats attiecas'), x('For the applicant of a case: nobody approves their own case', 'Для заявителя дела: никто не утверждает собственное дело', 'Uz lietas iesniedzēju: neviens neapstiprina pats savu lietu')],
          ],
        },
      ],
      acts: {
        decide: { text: x('Record a decision', 'Записать решение', 'Ierakstīt lēmumu'), off: x('You made the decision under appeal', 'Оспаривается ваше собственное решение', 'Tiek pārsūdzēts jūsu pašas lēmums') },
        back: backQueue,
      },
    }),
    duplicates: () => ({
      title: x('240 registrations, one case', '240 регистраций, одно дело', '240 reģistrācijas, viena lieta'),
      crumb: CASES.mass,
      frame,
      lead: x(
        'One publisher sent 240 registrations in an hour in Test. They are grouped with the three reports about them, and the limit holds the rest back.',
        'Один издатель отправил 240 регистраций за час в тестовой среде. Они объединены с тремя жалобами на них, остальное удерживает лимит.',
        'Viens izdevējs stundā testa vidē nosūtīja 240 reģistrācijas. Tās ir apvienotas ar trim sūdzībām par tām, un pārējo aiztur limits.',
      ),
      marks: [
        [x('Admitted', 'Принято', 'Pieņemtas'), ring('20', 'held')],
        [x('Held back', 'Удержано', 'Aizturētas'), ring('220', 'open')],
        [x('Retry', 'Повтор', 'Atkārtojums'), on(29, 'dec', 2026, '15:00')],
      ],
      blocks: [
        {
          kind: 'table',
          caption: x('What this case groups', 'Что объединяет это дело', 'Ko šī lieta apvieno'),
          head: [x('Item', 'Запись', 'Ieraksts'), x('Count', 'Число', 'Skaits'), x('Received', 'Получено', 'Saņemts'), t.state],
          num: [1],
          rows: [
            { cells: [x('Registrations of one publisher', 'Регистрации одного издателя', 'Viena izdevēja reģistrācijas'), '240', x('29 Dec 2026, 10:10 to 11:10 EET', '29 декабря 2026, с 10:10 до 11:10 EET', '2026. gada 29. decembrī, no 10:10 līdz 11:10 EET'), x('20 admitted, 220 held', '20 принято, 220 удержано', '20 pieņemtas, 220 aizturētas')] },
            { cells: [{ text: x('Report of mass registration', 'Жалоба на массовую регистрацию', 'Sūdzība par masveida reģistrāciju'), note: CASES.abuse }, '1', on(29, 'dec', 2026, '11:10'), x('The first: it opened the case', 'Первая: открыла дело', 'Pirmā: tā atvēra lietu')] },
            { cells: [x('Reports about the same publisher', 'Жалобы на того же издателя', 'Sūdzības par to pašu izdevēju'), '2', on(29, 'dec', 2026, '11:40'), x('Joined to this case, each reporter answered', 'Присоединены к делу, каждому заявителю отвечено', 'Pievienotas šai lietai, katram iesniedzējam atbildēts')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Limit in Test', 'Лимит в тестовой среде', 'Limits testa vidē'), x('20 registrations an hour for one publisher', '20 регистраций в час на одного издателя', '20 reģistrācijas stundā vienam izdevējam')],
            [x('Limit in Live', 'Лимит в рабочей среде', 'Limits darba vidē'), x('5 an hour for one publisher', '5 в час на одного издателя', '5 stundā vienam izdevējam')],
            [x('The publisher sees', 'Что видит издатель', 'Ko redz izdevējs'), x('The reason of the limit and the time of the retry', 'Причину лимита и время повтора', 'Limita iemeslu un atkārtojuma laiku')],
            [x('A held registration', 'Удержанная регистрация', 'Aizturēta reģistrācija'), x('Creates no agent and no badge', 'Не создаёт ни агента, ни отметки', 'Neizveido ne aģentu, ne atzīmi')],
          ],
        },
        t.demo,
      ],
      acts: { abuse: { text: x('Open the report', 'Открыть жалобу', 'Atvērt sūdzību'), kind: 'primary' }, back: backQueue },
    }),
    decided: () => ({
      title: x('The decision is recorded', 'Решение записано', 'Lēmums ir ierakstīts'),
      crumb: CASES.domain,
      frame,
      lead: x(
        `The complaint was accepted: ${CASES.publisher} no longer carries the mark “Domain confirmed”. A message was sent to each side; none is confirmed as received yet.`,
        `Жалоба принята: у ${CASES.publisher} больше нет отметки «Домен подтверждён». Каждой стороне отправлено сообщение; получение пока не подтверждено.`,
        `Sūdzība pieņemta: ${CASES.publisher} vairs nav atzīmes «Domēns apstiprināts». Katrai pusei nosūtīts ziņojums; saņemšana vēl nav apstiprināta.`,
      ),
      marks: [
        [t.decision, main(x('Complaint accepted', 'Жалоба принята', 'Sūdzība pieņemta'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), REVIEWER],
        [x('Decided', 'Решено', 'Izlemts'), decidedAt],
      ],
      blocks: [
        { kind: 'facts', rows: [...claim, [t.reason, because.accept]] },
        {
          kind: 'table',
          caption: x('What was sent', 'Что отправлено', 'Kas nosūtīts'),
          head: [x('Party', 'Сторона', 'Puse'), x('Sent', 'Отправлено', 'Nosūtīts'), x('Left out', 'Не включено', 'Nav iekļauts')],
          rows: [
            { cells: [x('The publisher', 'Издатель', 'Izdevējs'), x('The decision, its reason, how to prove the domain again, how to appeal', 'Решение, причина, как подтвердить домен заново, как обжаловать', 'Lēmums, iemesls, kā domēnu pierādīt no jauna, kā pārsūdzēt'), { text: x('Who complained', 'Кто жаловался', 'Kas sūdzējās'), withheld: true }] },
            { cells: [x('The complainant', 'Жалобщик', 'Sūdzētājs'), x('The decision and its reason', 'Решение и его причина', 'Lēmums un tā iemesls'), { text: x('Contacts of the publisher', 'Контакты издателя', 'Izdevēja kontakti'), withheld: true }] },
            { cells: [x('4 services with a connection', '4 сервиса с подключением', '4 pakalpojumi ar savienojumu'), x('The mark stopped, so each can check its own connection', 'Отметка снята, каждый может проверить своё подключение', 'Atzīme noņemta, katrs var pārbaudīt savu savienojumu'), { text: x('Who complained, and the other services', 'Кто жаловался и какие ещё сервисы', 'Kas sūdzējās un citi pakalpojumi'), withheld: true }] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Appeal', 'Апелляция', 'Apelācija'), x(`Open to the publisher until ${on(12, 'jan', 2027)}. Another moderator decides it.`, `Доступна издателю до ${on(12, 'jan', 2027)}. Её решает другой модератор.`, `Izdevējam pieejama līdz ${on(12, 'jan', 2027, undefined, true)}. To izlemj cits moderators.`)],
            [x('If the decision was wrong', 'Если решение ошибочно', 'Ja lēmums bija kļūdains'), x('The mark returns and the same parties are told', 'Отметка возвращается, тем же сторонам сообщают', 'Atzīme atgriežas, un tām pašām pusēm paziņo')],
          ],
        },
      ],
      acts: { back: backQueue },
    }),
    'decided-rejected': () => ({
      title: x('The complaint is rejected', 'Жалоба отклонена', 'Sūdzība ir noraidīta'),
      crumb: CASES.domain,
      frame,
      lead: x(
        `${CASES.publisher} keeps the mark “Domain confirmed”, and nothing changes for its agents.`,
        `${CASES.publisher} сохраняет отметку «Домен подтверждён», для его агентов ничего не меняется.`,
        `${CASES.publisher} saglabā atzīmi «Domēns apstiprināts», un tā aģentiem nekas nemainās.`,
      ),
      marks: [
        [t.decision, main(x('Complaint rejected', 'Жалоба отклонена', 'Sūdzība noraidīta'), 'over')],
        [x('Decided by', 'Решила', 'Izlēma'), REVIEWER],
        [x('Decided', 'Решено', 'Izlemts'), decidedAt],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...claim,
            [t.reason, because.reject],
            [x('The complainant', 'Жалобщик', 'Sūdzētājs'), x(`Was sent this reason and may appeal until ${on(12, 'jan', 2027)}. Another moderator decides.`, `Причина отправлена; обжаловать можно до ${on(12, 'jan', 2027)}. Решит другой модератор.`, `Iemesls nosūtīts; pārsūdzēt var līdz ${on(12, 'jan', 2027, undefined, true)}. Lems cits moderators.`)],
            [x('The publisher', 'Издатель', 'Izdevējs'), { text: x('Was sent the decision, not who complained', 'Отправлено решение, но не кто жаловался', 'Nosūtīts lēmums, bet ne tas, kas sūdzējās'), withheld: true }],
          ],
        },
      ],
      acts: { back: backQueue },
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('No case waits', 'Дел в очереди нет', 'Neviena lieta negaida'),
          text: x(
            'A case appears here when a registration needs a person, a card asks to be listed in the directory, a complaint is filed or a decision is appealed.',
            'Дело появляется здесь, когда регистрации нужен человек, карточка просит публикации в каталоге, подана жалоба или обжаловано решение.',
            'Lieta šeit parādās, kad reģistrācijai vajadzīgs cilvēks, kartīte lūdz publicēšanu katalogā, iesniegta sūdzība vai pārsūdzēts lēmums.',
          ),
        },
      ],
      acts: { abuse: { text: x('Confidential reports', 'Конфиденциальные жалобы', 'Konfidenciālās sūdzības'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const appeal: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const hotel = SITES.hotel;
  const crumb = APPEAL.id;
  const filed = on(29, 'dec', 2026, '13:05');
  const firstDue = on(30, 'dec', 2026, '13:05');
  const decisionDue = on(6, 'jan', 2027, '13:05');
  const movedDue = on(7, 'jan', 2027, '13:05');
  const repliedAt = on(30, 'dec', 2026, '09:20');
  const decided = on(30, 'dec', 2026, '10:15');
  const denied = on(29, 'dec', 2026, '12:50');
  const incident = x(`The incident of ${on(22, 'dec', 2026)} at ${hotel.name}`, `Инцидент от ${on(22, 'dec', 2026)} в ${hotel.name}`, `${on(22, 'dec', 2026)} incidents pakalpojumā ${hotel.name}`);
  // recount: only an accepted appeal has a fourth step.
  const path = (n: number, recount = false): Block => ({ kind: 'steps', label: x('Steps of an appeal', 'Шаги апелляции', 'Apelācijas soļi'), items: [x('Filed', 'Подана', 'Iesniegta'), x('In review', 'Проверка', 'Pārbaude'), x('Decided', 'Решена', 'Izlemta'), ...(recount ? [x('Counted again', 'Пересчёт', 'Pārrēķins')] : [])], at: n });
  const toCard = { text: x('Open the origin card', 'К карточке происхождения', 'Atvērt izcelsmes kartīti'), kind: 'quiet' as const };
  const evidence = (extra: boolean): Block => ({
    kind: 'table',
    caption: extra ? x('Evidence, 3 files', 'Доказательства, 3 файла', 'Pierādījumi, 3 faili') : x('Evidence, 2 files', 'Доказательства, 2 файла', 'Pierādījumi, 2 faili'),
    head: [x('File', 'Файл', 'Fails'), x('What it shows', 'Что показывает', 'Ko rāda'), x('Added', 'Добавлен', 'Pievienots')],
    rows: [
      { cells: [id('requests-22-dec.json'), x('One request with one key, sent once', 'Один запрос с одним ключом, отправлен один раз', 'Viens pieprasījums ar vienu atslēgu, nosūtīts vienreiz'), filed] },
      { cells: [id('hotel-status-notice.txt'), x('The hotel’s own notice of slow booking that evening', 'Сообщение самого отеля о медленном бронировании в тот вечер', 'Pašas viesnīcas paziņojums par lēnu rezervēšanu tajā vakarā'), filed] },
      ...(extra ? [{ cells: [id('requests-10-min.json'), x('The ten minutes the reviewer asked for', 'Десять минут, которые запросил проверяющий', 'Desmit minūtes, ko lūdza izskatītājs'), repliedAt] as Cell[] }] : []),
    ],
  });
  const disputed: Rows = [
    [x('Disputed fact', 'Оспоренный факт', 'Apstrīdētais fakts'), [incident, id(APPEAL.incident)]],
    [x('It says', 'Что в нём сказано', 'Kas tajā teikts'), x(`${hotel.link} sent three requests for one stay`, `${hotel.link} отправил три запроса на одно проживание`, `${hotel.link} nosūtīja trīs pieprasījumus par vienu uzturēšanos`)],
    [x('What it decided', 'Что он определил', 'Ko tas noteica'), x(`The denial of ${denied}`, `Отказ от ${denied}`, `${denied} atteikumu`)],
  ];
  // What the applicant wrote, the same to the applicant and to the reviewer.
  const statement = x('Atlas sent one request. The hotel’s booking system answered late and counted its own retries as three requests.', 'Atlas отправил один запрос. Система бронирования отеля ответила с опозданием и засчитала собственные повторы как три запроса.', 'Atlas nosūtīja vienu pieprasījumu. Viesnīcas rezervāciju sistēma atbildēja ar kavēšanos un savus atkārtojumus ieskaitīja kā trīs pieprasījumus.');
  const wrote: [string, Cell] = [x('You wrote', 'Вы написали', 'Jūs rakstījāt'), statement];
  const shop = SITES.shop;
  const filedTitle = x('The appeal is filed', 'Апелляция подана', 'Apelācija ir iesniegta');
  const lateFirst = on(31, 'dec', 2026, '12:20');
  const lateDue = on(7, 'jan', 2027, '12:20');
  const toRevocation = { text: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukumu'), kind: 'quiet' as const };
  // The appeal about the end of access that Paper Lantern confirmed late.
  const lateRows: Rows = [
    [x('Disputed', 'Что оспорено', 'Kas apstrīdēts'), x(`The record does not say that ${shop.name} confirmed late`, `В записи не сказано, что ${shop.name} подтвердил с опозданием`, `Ierakstā nav teikts, ka ${shop.name} apstiprināja novēloti`)],
    [x('Access ended at PactLatch', 'Доступ закрыт в PactLatch', 'Piekļuve beigta PactLatch'), on(30, 'dec', 2026, '12:00')],
    [x(`Verified at ${shop.name}`, `Проверено в ${shop.name}`, `Pārbaudīts pakalpojumā ${shop.name}`), { text: on(30, 'dec', 2026, '12:14'), note: x('the limit is 30 seconds', 'предел — 30 секунд', 'robeža ir 30 sekundes') }],
    [x('Filed', 'Подана', 'Iesniegta'), on(30, 'dec', 2026, '12:20')],
    [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('Access stays ended. The appeal does not reopen it.', 'Доступ остаётся закрытым. Апелляция его не возвращает.', 'Piekļuve paliek slēgta. Apelācija to neatjauno.')],
  ];
  const asked = (): Omit<AppSpec, 'blocks'> => ({
    title: x('File an appeal', 'Подать апелляцию', 'Iesniegt apelāciju'),
    lead: x('Choose what you dispute and say why it is wrong. Someone other than you reviews it.', 'Выберите, что вы оспариваете, и напишите, почему это неверно. Рассматривает не вы, а другой человек.', 'Izvēlieties, ko apstrīdat, un uzrakstiet, kāpēc tas ir nepareizi. Izskata cits cilvēks, nevis jūs.'),
  });
  const withdraw = { text: x('Withdraw the appeal', 'Отозвать апелляцию', 'Atsaukt apelāciju'), kind: 'quiet' as const };
  // why: what the person had written when no answer came. Then leaving is not the same as never having filed.
  const appealForm = (why?: string): Block => ({
    kind: 'form',
    action: w.to('submit'),
    submit: x('File the appeal', 'Подать апелляцию', 'Iesniegt apelāciju'),
    cancel: w.link('back', why ? withdraw.text : x('Do not file', 'Не подавать', 'Neiesniegt'), 'quiet'),
    note: x('The service is asked about its own record and is not told who appealed.', 'Сервис спрашивают о его собственной записи и не сообщают, кто подал апелляцию.', 'Pakalpojumam jautā par tā paša ierakstu un nepaziņo, kas iesniedza apelāciju.'),
    fields: [
      {
        name: 'what',
        label: x('What you dispute', 'Что вы оспариваете', 'Ko jūs apstrīdat'),
        required: true,
        value: why ? 'fact' : '',
        options: [
          ['', x('Choose one', 'Выберите', 'Izvēlieties')],
          ['fact', x(`${hotel.name}: an incident`, `${hotel.name}: инцидент`, `${hotel.name}: incidents`)],
          ['late', x(`${shop.name}: a late end`, `${shop.name}: опоздание`, `${shop.name}: nokavēts`)],
          ['answer', x(`${hotel.name}: its answer`, `${hotel.name}: его ответ`, `${hotel.name}: tās atbilde`)],
          ['recovery', x('An unconfirmed recovery', 'Отказ в восстановлении', 'Neapstiprināta atkopšana')],
          ['decision', x('A refusal by a service', 'Отказ сервиса', 'Pakalpojuma atteikums')],
        ],
      },
      { name: 'why', label: x('Why it is wrong, and what should change', 'Почему это неверно и что изменить', 'Kāpēc tas ir nepareizi un kas jāmaina'), area: true, required: true, value: why },
      { name: 'evidence', label: x('Evidence', 'Доказательства', 'Pierādījumi'), type: 'file', value: why ? 'requests-22-dec.json, 12 KB' : undefined, hint: x('Up to 5 files. Leave out secrets and other people’s data.', 'До 5 файлов. Не прикладывайте секреты и чужие данные.', 'Līdz 5 failiem. Nepievienojiet noslēpumus un citu cilvēku datus.') },
    ],
  });
  const forum = SITES.forum;
  // A block is a decision of the forum: PactLatch carries the dispute there and changes nothing itself.
  const blockRows: Rows = [
    [x('Blocked', 'Заблокирован', 'Bloķēts'), [id(forum.link), on(29, 'dec', 2026, '14:10')]],
    [x('Who decides', 'Кто решает', 'Kas lemj'), x(`${forum.name}, by its own procedure. PactLatch cannot lift the block.`, `${forum.name} по своей процедуре. PactLatch не может снять блокировку.`, `${forum.name} pēc savas kārtības. PactLatch bloķēšanu atcelt nevar.`)],
    [x('Closed meanwhile', 'Пока закрыто', 'Pagaidām slēgts'), x(`Sign-in, reading and drafts at ${forum.name}, and orders in its shop`, `Вход, чтение и черновики на ${forum.name}, а также заказы в его магазине`, `Pierakstīšanās, lasīšana un melnraksti ${forum.name}, kā arī pasūtījumi tā veikalā`)],
    [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), x('Not affected and not told', 'Не затронуты и не уведомлены', 'Nav skarti un nav informēti')],
  ];
  // The revocation of 30 Dec 2026 at the hotel: true while its answer is missing and after an answer that confirms nothing.
  const hotelRows: Rows = [
    [x('Revocation', 'Отзыв', 'Atsaukums'), [id(APPEAL.revocation), on(30, 'dec', 2026, '12:00')]],
    [x('Name there', 'Имя там', 'Vārds tur'), id(hotel.link)],
    [x('Disputed', 'Что оспорено', 'Kas apstrīdēts'), x(`${hotel.name} has not confirmed that access ended`, `${hotel.name} не подтвердил, что доступ закрыт`, `${hotel.name} nav apstiprinājusi, ka piekļuve ir slēgta`)],
    [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('PactLatch keeps refusing Atlas. Whether the hotel still accepts it is not known.', 'PactLatch по-прежнему отказывает Atlas. Принимает ли его ещё отель, неизвестно.', 'PactLatch joprojām atsaka Atlas. Vai viesnīca to vēl pieņem, nav zināms.')],
  ];
  const inReview = (): AppSpec => ({
      title: x('In review by someone else', 'Рассматривает другой человек', 'Izskata cits cilvēks'),
      crumb,
      lead: x(
        `${REVIEWER} reviews case ${APPEAL.id}. She is not the applicant, not the hotel and not the author of the fact.`,
        `Дело ${APPEAL.id} рассматривает ${REVIEWER}. Она не заявитель, не отель и не автор факта.`,
        `Lietu ${APPEAL.id} izskata ${REVIEWER}. Viņa nav ne iesniedzēja, ne viesnīca, ne fakta autore.`,
      ),
      marks: [
        [t.state, ring(x('In review', 'На рассмотрении', 'Tiek izskatīta'), 'open')],
        [t.nextStep, x('Decision with reasons', 'Решение с обоснованием', 'Lēmums ar pamatojumu')],
        [t.due, decisionDue],
      ],
      blocks: [
        path(1),
        {
          kind: 'pairs',
          sides: [
            {
              title: x('What you see', 'Что видите вы', 'Ko redzat jūs'),
              rows: [
                [x('Applicant', 'Заявитель', 'Iesniedzējs'), x(`You, ${PEOPLE.owner}`, `Вы, ${PEOPLE.owner}`, `Jūs, ${PEOPLE.owner}`)],
                [x('Subject', 'Предмет', 'Priekšmets'), { text: agent.name, note: agent.id }],
                [x('Your text', 'Ваш текст', 'Jūsu teksts'), statement],
              ],
            },
            {
              title: x(`What ${hotel.name} sees`, `Что видит ${hotel.name}`, `Ko redz ${hotel.name}`),
              rows: [
                [x('Applicant', 'Заявитель', 'Iesniedzējs'), { text: x('Not shown', 'Не показан', 'Netiek rādīts'), withheld: true }],
                [x('Subject', 'Предмет', 'Priekšmets'), x(`Its own record about ${hotel.link}`, `Его собственная запись про ${hotel.link}`, `Tās pašas ieraksts par ${hotel.link}`)],
                [x('Evidence', 'Доказательства', 'Pierādījumi'), { text: x('Not shown: only a question about its record', 'Не показаны: только вопрос о его записи', 'Netiek rādīti: tikai jautājums par tās ierakstu'), withheld: true }],
              ],
            },
          ],
        },
        { ...evidence(false), part: true },
        { kind: 'facts', rows: [[x('Taken into review', 'Взято в работу', 'Pieņemts izskatīšanā'), on(29, 'dec', 2026, '14:05')], [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('The fact is marked “disputed”, and the denial stands', 'Факт отмечен как «оспорен», отказ остаётся в силе', 'Fakts ir atzīmēts kā «apstrīdēts», un atteikums paliek spēkā')]] },
      ],
  });
  const reasonField = { label: x('Reason, sent to both sides', 'Причина, её получат обе стороны', 'Iemesls, to saņems abas puses'), area: true };
  const goBack = { text: x('Go back', 'Вернуться', 'Atgriezties'), kind: 'quiet' as const, focus: true };
  // first: the case before any request to the applicant and before the hotel answered.
  const review = (first = false): AppSpec => ({
      title: x('An incident is disputed', 'Оспорен инцидент', 'Apstrīdēts incidents'),
      crumb,
      frame: cloudFrame,
      nav: 'moderation',
      lead: x(
        `The owner of an agent says ${hotel.name} recorded its own timeout as the agent’s fault. You are neither side, so you may decide.`,
        `Владелец агента утверждает, что ${hotel.name} записал собственный тайм-аут как ошибку агента. Вы не сторона дела и можете его решить.`,
        `Aģenta īpašnieks apgalvo, ka ${hotel.name} savu noildzi ierakstīja kā aģenta kļūdu. Jūs neesat lietas puse un drīkstat to izlemt.`,
      ),
      marks: [
        [x('You', 'Вы', 'Jūs'), ring(x('Neither party', 'Не сторона дела', 'Neesat puse'), 'held')],
        first ? [x('More evidence', 'Ещё доказательства', 'Vēl pierādījumi'), x('None asked for now', 'Сейчас не запрошены', 'Pašlaik nav lūgti')] : [x('Applicant replied', 'Заявитель ответил', 'Iesniedzējs atbildēja'), repliedAt],
        [x('Decision due', 'Решение до', 'Lēmums līdz'), first ? decisionDue : movedDue],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...disputed.slice(0, 2),
            [x('The applicant wrote', 'Заявитель написал', 'Iesniedzējs rakstīja'), statement],
            first
              ? [hotel.name, x('Asked about its own record, no answer yet', 'Запрошен о своей записи, ответа пока нет', 'Tai jautāts par pašas ierakstu, atbildes vēl nav')]
              : [x('The hotel answered', 'Отель ответил', 'Viesnīca atbildēja'), { text: x('Its own booking system timed out', 'Произошёл тайм-аут его собственной системы бронирования', 'Noildze radās tās pašas rezervāciju sistēmā'), note: on(30, 'dec', 2026, '10:05') }],
            [x('Applicant', 'Заявитель', 'Iesniedzējs'), { text: PEOPLE.owner, note: x('shown to you only, to rule out a conflict', 'виден только вам, чтобы исключить конфликт', 'redzams tikai jums, lai izslēgtu konfliktu') }],
          ],
        },
        ...(first
          ? []
          : ([
              {
                kind: 'table',
                caption: x('Log of the hotel, 3 entries', 'Журнал отеля, 3 записи', 'Viesnīcas žurnāls, 3 ieraksti'),
                head: [x('Arrived', 'Пришёл', 'Pienāca'), x('Key of the request', 'Ключ запроса', 'Pieprasījuma atslēga'), x('Answered', 'Отвечен', 'Atbildēts')],
                rows: [
                  { cells: [x('22 Dec 2026, 18:04:05 EET', '22 декабря 2026, 18:04:05 EET', '2026. gada 22. decembrī, 18:04:05 EET'), id(APPEAL.key), t.none] },
                  { cells: ['18:04:20 EET', id(APPEAL.key), t.none] },
                  { cells: ['18:04:35 EET', id(APPEAL.key), '18:04:41 EET'] },
                ],
              },
            ] as Block[])),
        evidence(!first),
      ],
  });
  // What was sent in each of the other appeals.
  const sentText = {
    late: x(`${shop.name} confirmed 14 minutes after the end. The record should say that this was late.`, `${shop.name} подтвердил через 14 минут после отзыва. В записи должно быть сказано, что это поздно.`, `${shop.name} apstiprināja 14 minūtes pēc atsaukuma. Ierakstā jābūt teiktam, ka tas ir par vēlu.`),
    hotel: x('The answer says “account locked”. It says nothing about reserving a room, so I cannot tell if Atlas still may.', 'В ответе сказано «аккаунт заблокирован». О бронировании номера там ничего нет, и я не знаю, может ли его ещё делать Atlas.', 'Atbildē teikts «konts bloķēts». Par numura rezervēšanu tur nav nekā, un es nezinu, vai Atlas to vēl drīkst.'),
    registration: x('The publisher of Ledger proved its domain. The site read an old record.', 'Издатель Ledger подтвердил свой домен. Сайт прочитал старую запись.', 'Ledger izdevējs ir pierādījis savu domēnu. Vietne nolasīja vecu ierakstu.'),
    block: x('Atlas saved drafts for me and published nothing. Please say which rule it broke.', 'Atlas сохранял для меня черновики и ничего не публиковал. Укажите, какое правило он нарушил.', 'Atlas man saglabāja melnrakstus un neko nepublicēja. Lūdzu, nosauciet, kuru noteikumu tas pārkāpa.'),
  };
  const youWrote = (text: string): [string, Cell] => [wrote[0], text];
  const wroteLate = youWrote(sentText.late);
  // One withdrawal, asked and confirmed in the same words for each case; what it leaves behind is said by the case.
  const withdrawAsk = x('Withdraw this appeal?', 'Отозвать эту апелляцию?', 'Atsaukt šo apelāciju?');
  const withdrawActs: AppSpec['acts'] = {
    confirm: { text: withdraw.text, kind: 'ink' },
    cancel: { text: x('Keep the appeal', 'Оставить апелляцию', 'Paturēt apelāciju'), kind: 'quiet', focus: true },
  };
  const caseCloses: [string, string] = [x('The case', 'Дело', 'Lieta'), x('Is closed without a decision', 'Закрывается без решения', 'Tiek slēgta bez lēmuma')];
  const newAppeal = x('A new appeal', 'Новая апелляция', 'Jauna apelācija');
  const factEnds: [string, string][] = [
    caseCloses,
    [x('The fact', 'Факт', 'Fakts'), x('Stays counted; the mark “disputed” goes', 'Продолжает учитываться; отметка «оспорен» снимается', 'Joprojām tiek skaitīts; atzīme «apstrīdēts» tiek noņemta')],
    [newAppeal, x(`Possible until ${on(21, 'jan', 2027)}`, `Возможна до ${on(21, 'jan', 2027)}`, `Iespējama līdz ${on(21, 'jan', 2027, undefined, true)}`)],
  ];
  const fileLeft: [string, string] = [x('The file asked for', 'Запрошенный файл', 'Lūgtais fails'), x('No longer needed', 'Больше не нужен', 'Vairs nav vajadzīgs')];
  const lateStays = x('Stays as it is, with no word about being late', 'Остаётся прежней, без слов об опоздании', 'Paliek, kā ir, bez norādes par nokavēšanos');
  const lateEnds: [string, string][] = [
    caseCloses,
    [x('The record', 'Запись', 'Ieraksts'), lateStays],
    [newAppeal, x(`Possible until ${on(29, 'jan', 2027)}`, `Возможна до ${on(29, 'jan', 2027)}`, `Iespējama līdz ${on(29, 'jan', 2027, undefined, true)}`)],
  ];
  const hotelEnds: [string, string][] = [caseCloses, [x('The revocation', 'Отзыв', 'Atsaukums'), x('Stays in force', 'Остаётся в силе', 'Paliek spēkā')]];
  const registrationEnds: [string, string][] = [caseCloses, [x('The refusal', 'Отказ', 'Atteikums'), x('Stays in force', 'Остаётся в силе', 'Paliek spēkā')]];
  const reviewStops: [string, string] = [REVIEWER, x('Is told, and the review stops', 'Получает сообщение, проверка прекращается', 'Saņem ziņu, un pārbaude tiek pārtraukta')];
  const lateReviewEnds = [...lateEnds, reviewStops];
  const registrationReviewEnds = [...registrationEnds, reviewStops];
  const secondEnds: [string, string][] = [
    caseCloses,
    [x('The rejection', 'Отклонение', 'Noraidījums'), x('Stays in force', 'Остаётся в силе', 'Paliek spēkā')],
    [newAppeal, x(`Possible until ${on(13, 'jan', 2027)}`, `Возможна до ${on(13, 'jan', 2027)}`, `Iespējama līdz ${on(13, 'jan', 2027, undefined, true)}`)],
    [SECOND, x('Is told, and the review stops', 'Получает сообщение, проверка прекращается', 'Saņem ziņu, un pārbaude tiek pārtraukta')],
  ];
  // A withdrawal that got no answer: the case may be closed already. what: what the question listed before it, true only if it arrived.
  const withdrawUnknown = (no: string, what: [string, string][]): AppSpec => ({
    title: x('Is the appeal withdrawn?', 'Отозвана ли апелляция?', 'Vai apelācija ir atsaukta?'),
    crumb: no,
    lead: x(
      `Until this is known, count on case ${no} being open.`,
      `Пока это неизвестно, считайте, что дело ${no} открыто.`,
      `Kamēr tas nav zināms, rēķinieties, ka lieta ${no} ir atvērta.`,
    ),
    top: unanswered(locale, w.pair, false),
    blocks: [{ kind: 'head', text: x('If the withdrawal arrived', 'Если отзыв дошёл', 'Ja atsaukums pienāca') }, { kind: 'facts', rows: what }],
    acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' }, case: { text: x('Open the case', 'Открыть дело', 'Atvērt lietu'), kind: 'quiet' } },
  });
  const withdrawnTitle = x('The appeal is withdrawn', 'Апелляция отозвана', 'Apelācija ir atsaukta');
  const withdrawnMarks = (at: string): [string, Cell][] => [
    [t.state, ring(x('Withdrawn', 'Отозвана', 'Atsaukta'), 'over')],
    [x('Withdrawn by', 'Кто отозвал', 'Kas atsauca'), x('You', 'Вы', 'Jūs')],
    [x('Withdrawn at', 'Отозвана', 'Atsaukta'), at],
  ];
  const withdrawnFact = (at: string, more: Rows = []): AppSpec => ({
      title: withdrawnTitle,
      crumb,
      lead: x(
        `Case ${APPEAL.id} is closed without a decision. The fact is counted and is no longer marked “disputed”.`,
        `Дело ${APPEAL.id} закрыто без решения. Факт учитывается, отметка «оспорен» снята.`,
        `Lieta ${APPEAL.id} ir slēgta bez lēmuma. Fakts tiek skaitīts, atzīme «apstrīdēts» ir noņemta.`,
      ),
      marks: withdrawnMarks(at),
      blocks: [{ kind: 'facts', rows: [...disputed, ...more, [x('A new appeal', 'Новая апелляция', 'Jauna apelācija'), x(`Possible until ${on(21, 'jan', 2027)}`, `Возможна до ${on(21, 'jan', 2027)}`, `Iespējama līdz ${on(21, 'jan', 2027, undefined, true)}`)]] }],
      acts: { trust: toCard },
  });
  const lateSubmitted = (): AppSpec => ({
      title: filedTitle,
      crumb: APPEAL.late,
      lead: x(
        `Case ${APPEAL.late} is registered. A reviewer who is not you makes a first assessment by ${lateFirst}.`,
        `Дело ${APPEAL.late} зарегистрировано. Проверяющий — не вы — даст первую оценку до ${lateFirst}.`,
        `Lieta ${APPEAL.late} ir reģistrēta. Izskatītājs, kas neesat jūs, sniegs pirmo vērtējumu līdz ${on(31, 'dec', 2026, '12:20', true)}.`,
      ),
      marks: [
        [t.state, ring(x('Received', 'Получена', 'Saņemta'), 'open')],
        [t.nextStep, x('First assessment', 'Первая оценка', 'Pirmais vērtējums')],
        [t.due, lateFirst],
      ],
      blocks: [path(0), { kind: 'facts', rows: [wroteLate, ...lateRows, [x('Decision due', 'Решение до', 'Lēmums līdz'), lateDue]] }],
  });
  const evidenceAsked = (): AppSpec => ({
      title: x('The reviewer asks for one file', 'Проверяющий просит один файл', 'Izskatītājs lūdz vienu failu'),
      crumb,
      lead: x(
        `${REVIEWER} needs the request log of Atlas for ${on(22, 'dec', 2026)}, 18:00 to 18:10 EET. Reply by ${on(2, 'jan', 2027, '13:05')}.`,
        `${REVIEWER} нужен журнал запросов Atlas за ${on(22, 'dec', 2026)}, с 18:00 до 18:10 EET. Ответьте до ${on(2, 'jan', 2027, '13:05')}.`,
        `${REVIEWER} vajadzīgs Atlas pieprasījumu žurnāls par ${on(22, 'dec', 2026)}, no 18:00 līdz 18:10 EET. Atbildiet līdz ${on(2, 'jan', 2027, '13:05', true)}.`,
      ),
      marks: [
        [t.state, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')],
        [t.nextStep, x('Your reply', 'Ваш ответ', 'Jūsu atbilde')],
        [t.due, on(2, 'jan', 2027, '13:05')],
      ],
      blocks: [
        path(1),
        {
          kind: 'facts',
          rows: [
            [x('Asked', 'Запрошено', 'Lūgts'), on(29, 'dec', 2026, '16:30')],
            [x('Why', 'Зачем', 'Kāpēc'), x('The first log covers the day, and the hotel’s record names a ten-minute window', 'Первый журнал охватывает день, а запись отеля называет окно в десять минут', 'Pirmais žurnāls aptver dienu, bet viesnīcas ieraksts nosauc desmit minūšu logu')],
            [x('The decision term', 'Срок решения', 'Lēmuma termiņš'), x('Moves by the days you take to reply', 'Сдвигается на дни, которые займёт ваш ответ', 'Pārceļas par dienām, ko aizņem jūsu atbilde')],
            [x('Without a reply', 'Без ответа', 'Bez atbildes'), x('The case is decided on what is already there', 'Дело решают по тому, что уже есть', 'Lietu izlemj pēc tā, kas jau ir')],
          ],
        },
      ],
  });
  // sent: the same reply after no answer came.
  const replyForm = (sent = false): Block => ({
    kind: 'form',
    action: w.to('reply'),
    submit: sent ? x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz') : x('Send the reply', 'Отправить ответ', 'Nosūtīt atbildi'),
    cancel: w.link('withdraw', withdraw.text, 'quiet'),
    fields: [
      { name: 'file', label: x('The request log, 18:00 to 18:10 EET', 'Журнал запросов, 18:00–18:10 EET', 'Pieprasījumu žurnāls, 18:00–18:10 EET'), type: 'file', value: sent ? 'requests-10-min.json, 4 KB' : undefined, required: true },
      { name: 'note', label: x('Note to the reviewer', 'Заметка проверяющему', 'Piezīme izskatītājam'), area: true, hint: x('Optional. The hotel does not see it.', 'Необязательно. Отель её не видит.', 'Nav obligāti. Viesnīca to neredz.') },
    ],
  });
  // The two refusals of Ledger on the operator's list of failed registrations.
  const refusedRows = (at: string): Rows => [
    [x('Agent', 'Агент', 'Aģents'), { text: x('Ledger, version 0.4', 'Ledger, версия 0.4', 'Ledger, versija 0.4'), note: ORG_IDP }],
    [x('Refused by', 'Кто отказал', 'Kas atteica'), at],
    [x('Its reason', 'Причина', 'Iemesls'), x('The publisher of the agent is not verified', 'Издатель агента не проверен', 'Aģenta izdevējs nav pārbaudīts')],
    [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('Ledger is not registered there, and nothing is tried again', 'Ledger там не зарегистрирован, повторных попыток нет', 'Ledger tur nav reģistrēts, un atkārtotu mēģinājumu nav')],
  ];
  // One form for each case beside the first one. why: what was written when no answer came; then leaving withdraws the appeal.
  const caseForm = (submit: string, leave: string, label: string, why?: string, note?: string): Block => ({
    kind: 'form',
    action: w.to('submit'),
    submit: why ? x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz') : submit,
    cancel: w.link('back', why ? withdraw.text : leave, 'quiet'),
    note,
    fields: [
      { name: 'why', label, area: true, required: true, value: why },
      { name: 'evidence', label: x('Evidence', 'Доказательства', 'Pierādījumi'), type: 'file', hint: x('Up to 5 files. Leave out secrets and other people’s data.', 'До 5 файлов. Не прикладывайте секреты и чужие данные.', 'Līdz 5 failiem. Nepievienojiet noslēpumus un citu cilvēku datus.') },
    ],
  });
  const fileIt = x('File the appeal', 'Подать апелляцию', 'Iesniegt apelāciju');
  const doNotFile = x('Do not file', 'Не подавать', 'Neiesniegt');
  const hotelForm = (why?: string): AppSpec => ({
    title: x('Dispute the hotel’s record', 'Оспорить запись отеля', 'Apstrīdēt viesnīcas ierakstu'),
    lead: x(
      `Say what ${hotel.name} still lets Atlas do, or what its answer leaves out. Someone other than you reviews it.`,
      `Напишите, что ${hotel.name} ещё позволяет Atlas или чего нет в его ответе. Рассматривает не вы, а другой человек.`,
      `Uzrakstiet, ko ${hotel.name} vēl ļauj Atlas vai kā trūkst tās atbildē. Izskata cits cilvēks, nevis jūs.`,
    ),
    blocks: [
      { kind: 'facts', rows: hotelRows },
      caseForm(fileIt, doNotFile, x('What is wrong, and what should change', 'Что неверно и что изменить', 'Kas ir nepareizi un kas jāmaina'), why, x('The hotel is asked about its own record and is not told who appealed.', 'Отель спрашивают о его собственной записи и не сообщают, кто подал апелляцию.', 'Viesnīcai jautā par tās pašas ierakstu un nepaziņo, kas iesniedza apelāciju.')),
    ],
  });
  // Elin Sato answers for Ledger, so this appeal is hers from the list of failed registrations to the decision.
  const elin: Pick<AppSpec, 'frame' | 'nav'> = { frame: orgFrame(STAFF.operator), nav: 'revocations' };
  const registrationForm = (why?: string): AppSpec => ({
    ...elin,
    title: x('Appeal a refused registration', 'Обжаловать отказ в регистрации', 'Pārsūdzēt reģistrācijas atteikumu'),
    lead: x(
      `Say why the reason ${hotel.name} gave is wrong. Someone other than you reviews it.`,
      `Напишите, почему причина, которую назвал ${hotel.name}, неверна. Рассматривает не вы, а другой человек.`,
      `Uzrakstiet, kāpēc ${hotel.name} nosauktais iemesls ir nepareizs. Izskata cits cilvēks, nevis jūs.`,
    ),
    blocks: [{ kind: 'facts', rows: refusedRows(hotel.name) }, caseForm(fileIt, doNotFile, x('Why the reason is wrong', 'Почему причина неверна', 'Kāpēc iemesls ir nepareizs'), why)],
  });
  const blockForm = (why?: string): AppSpec => ({
    title: x('Dispute the block', 'Оспорить блокировку', 'Apstrīdēt bloķēšanu'),
    lead: x(
      `${forum.name} blocked ${forum.link}. PactLatch sends your dispute there, and the forum decides.`,
      `${forum.name} заблокировал ${forum.link}. PactLatch передаст туда ваше возражение, а решит форум.`,
      `${forum.name} bloķēja ${forum.link}. PactLatch nosūtīs turp jūsu iebildumu, un lems forums.`,
    ),
    blocks: [
      { kind: 'facts', rows: blockRows },
      caseForm(
        x('Send to the forum', 'Отправить форуму', 'Nosūtīt forumam'),
        x('Do not send', 'Не отправлять', 'Nesūtīt'),
        x('Why the block is wrong', 'Почему блокировка ошибочна', 'Kāpēc bloķēšana ir kļūdaina'),
        why,
        x(
          `${forum.name} gets the name ${forum.link}, your text and your files. Your own name, your email and your other services are not sent.`,
          `${forum.name} получит имя ${forum.link}, ваш текст и файлы. Ваше имя, почта и другие ваши сервисы не передаются.`,
          `${forum.name} saņems vārdu ${forum.link}, jūsu tekstu un failus. Jūsu vārds, e-pasts un citi jūsu pakalpojumi netiek nosūtīti.`,
        ),
      ),
    ],
  });
  const toRegistrations = { text: x('Failed registrations', 'Несостоявшиеся регистрации', 'Neizdevušās reģistrācijas'), kind: 'quiet' as const };
  const toQueue = { text: x('Open revocations', 'К отзывам доступа', 'Atvērt atsaukumus'), kind: 'quiet' as const };
  const toBlock = { text: x('Back to the block', 'К блокировке', 'Atpakaļ pie bloķēšanas'), kind: 'quiet' as const };
  const hotelFiled = (): AppSpec => ({
      title: filedTitle,
      crumb: APPEAL.hotel,
      lead: x(
        `Case ${APPEAL.hotel} asks ${hotel.name} for its own record. The appeal does not confirm that access ended there.`,
        `В деле ${APPEAL.hotel} у ${hotel.name} запрошена его собственная запись. Апелляция не подтверждает, что доступ там закрыт.`,
        `Lietā ${APPEAL.hotel} no ${hotel.name} pieprasīts tās pašas ieraksts. Apelācija neapstiprina, ka piekļuve tur ir slēgta.`,
      ),
      marks: [
        [t.state, ring(x('Received', 'Получена', 'Saņemta'), 'open')],
        [t.nextStep, x('First assessment', 'Первая оценка', 'Pirmais vērtējums')],
        [t.due, on(31, 'dec', 2026, '12:25')],
      ],
      blocks: [path(0), { kind: 'facts', rows: [youWrote(sentText.hotel), ...hotelRows, [x('Filed', 'Подана', 'Iesniegta'), on(30, 'dec', 2026, '12:25')], [x('Decision due', 'Решение до', 'Lēmums līdz'), on(7, 'jan', 2027, '12:25')]] }],
  });
  const registrationFiled = (): AppSpec => ({
      ...elin,
      title: filedTitle,
      crumb: APPEAL.refusedHotel,
      lead: x(
        `Case ${APPEAL.refusedHotel} is registered. Ledger stays unregistered at ${hotel.name} while it is open.`,
        `Дело ${APPEAL.refusedHotel} зарегистрировано. Пока оно открыто, Ledger в ${hotel.name} не зарегистрирован.`,
        `Lieta ${APPEAL.refusedHotel} ir reģistrēta. Kamēr tā ir atvērta, Ledger pakalpojumā ${hotel.name} nav reģistrēts.`,
      ),
      marks: [
        [t.state, ring(x('Received', 'Получена', 'Saņemta'), 'open')],
        [t.nextStep, x('First assessment', 'Первая оценка', 'Pirmais vērtējums')],
        [t.due, on(31, 'dec', 2026, '12:30')],
      ],
      blocks: [path(0), { kind: 'facts', rows: [youWrote(sentText.registration), ...refusedRows(hotel.name), [x('Filed', 'Подана', 'Iesniegta'), on(30, 'dec', 2026, '12:30')], [x('Decision due', 'Решение до', 'Lēmums līdz'), on(7, 'jan', 2027, '12:30')]] }],
  });
  // A withdrawal is recorded whether the appeal had arrived or not; whoever already had it is told.
  const recorded = (told: string, at: string, rows: Rows): AppSpec => ({
    title: x('Your withdrawal is recorded', 'Отзыв апелляции записан', 'Jūsu atsaukums ir ierakstīts'),
    lead: x(
      `If the appeal had already gone to ${told}, they have it and are told that it is withdrawn.`,
      `Если апелляция уже ушла в ${told}, она там есть, и туда сообщают, что она отозвана.`,
      `Ja apelācija jau bija nonākusi pie ${told}, tā tur ir, un turp paziņo, ka tā atsaukta.`,
    ),
    marks: withdrawnMarks(at),
    blocks: [{ kind: 'facts', rows }],
  });
  const lateInReview = (): AppSpec => ({
      title: x('In review by someone else', 'Рассматривает другой человек', 'Izskata cits cilvēks'),
      crumb: APPEAL.late,
      lead: x(
        `${REVIEWER} reviews case ${APPEAL.late}. She is neither you nor ${shop.name}.`,
        `Дело ${APPEAL.late} рассматривает ${REVIEWER}. Это не вы и не ${shop.name}.`,
        `Lietu ${APPEAL.late} izskata ${REVIEWER}. Tā neesat ne jūs, ne ${shop.name}.`,
      ),
      marks: [
        [t.state, ring(x('In review', 'На рассмотрении', 'Tiek izskatīta'), 'open')],
        [t.nextStep, x('Decision with reasons', 'Решение с обоснованием', 'Lēmums ar pamatojumu')],
        [t.due, lateDue],
      ],
      blocks: [
        path(1),
        {
          kind: 'facts',
          rows: [
            wroteLate,
            ...lateRows,
            [x('Taken into review', 'Взято в работу', 'Pieņemts izskatīšanā'), on(30, 'dec', 2026, '13:05')],
            [x(`${shop.name} sees`, `Что видит ${shop.name}`, `Ko redz ${shop.name}`), { text: x('A question about its own log, not who appealed', 'Вопрос о его собственном журнале, но не кто подал апелляцию', 'Jautājumu par savu žurnālu, bet ne to, kas iesniedza apelāciju'), withheld: true }],
          ],
        },
      ],
  });
  const registrationInReview = (): AppSpec => ({
      ...elin,
      title: x('A refused registration in review', 'Отказ в регистрации на проверке', 'Reģistrācijas atteikums tiek izskatīts'),
      crumb: APPEAL.refusedForum,
      lead: x(
        `${REVIEWER} reviews case ${APPEAL.refusedForum}. She is neither you nor ${forum.name}.`,
        `Дело ${APPEAL.refusedForum} рассматривает ${REVIEWER}. Это не вы и не ${forum.name}.`,
        `Lietu ${APPEAL.refusedForum} izskata ${REVIEWER}. Tā neesat ne jūs, ne ${forum.name}.`,
      ),
      marks: [
        [t.state, ring(x('In review', 'На рассмотрении', 'Tiek izskatīta'), 'open')],
        [t.nextStep, x('Decision with reasons', 'Решение с обоснованием', 'Lēmums ar pamatojumu')],
        [t.due, on(5, 'jan', 2027, '11:30')],
      ],
      blocks: [path(1), { kind: 'facts', rows: [youWrote(sentText.registration), ...refusedRows(forum.name), [x('Filed', 'Подана', 'Iesniegta'), on(28, 'dec', 2026, '11:30')]] }],
  });
  const secondFiled = (): AppSpec => ({
      title: x('Sent to another reviewer', 'Передано другому проверяющему', 'Nodots citam izskatītājam'),
      crumb: APPEAL.second,
      lead: x(
        `Case ${APPEAL.second} asks ${SECOND} to look at the rejection of ${APPEAL.id}. Nothing changes until it is decided.`,
        `В деле ${APPEAL.second} ${SECOND} попросили пересмотреть отклонение ${APPEAL.id}. До решения ничего не меняется.`,
        `Lietā ${APPEAL.second} ${SECOND} lūgts pārskatīt ${APPEAL.id} noraidījumu. Līdz lēmumam nekas nemainās.`,
      ),
      marks: [
        [t.state, ring(x('Received', 'Получена', 'Saņemta'), 'open')],
        [x('Reviewer', 'Рассматривает', 'Izskata'), { text: SECOND, note: x('took no part in the first decision', 'не участвовал в первом решении', 'nepiedalījās pirmajā lēmumā') }],
        [t.due, on(8, 'jan', 2027, '10:15')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Appeals', 'Что обжалуется', 'Ko pārsūdz'), x(`The rejection of ${APPEAL.id}`, `Отклонение ${APPEAL.id}`, `${APPEAL.id} noraidījums`)],
            [x('He reads', 'Он читает', 'Viņš lasa'), x('The same evidence and the reasons of the rejection', 'Те же доказательства и причины отклонения', 'Tos pašus pierādījumus un noraidījuma iemeslus')],
            [x('His decision', 'Его решение', 'Viņa lēmums'), x('Is the last one inside PactLatch', 'Последнее внутри PactLatch', 'Ir pēdējais PactLatch ietvaros')],
            [x('Until then', 'До тех пор', 'Līdz tam'), x('The fact is counted and the denial stands', 'Факт учитывается, отказ остаётся в силе', 'Fakts tiek skaitīts, un atteikums paliek spēkā')],
          ],
        },
      ],
  });
  const lateWithdrawn = (at: string, more: Rows = []): AppSpec => ({
      title: withdrawnTitle,
      crumb: APPEAL.late,
      lead: x(
        `Case ${APPEAL.late} is closed without a decision. The record stays as it was, and access stays ended.`,
        `Дело ${APPEAL.late} закрыто без решения. Запись осталась прежней, доступ остаётся закрытым.`,
        `Lieta ${APPEAL.late} ir slēgta bez lēmuma. Ieraksts palika, kā bija, un piekļuve paliek slēgta.`,
      ),
      marks: withdrawnMarks(at),
      blocks: [{ kind: 'facts', rows: [...lateRows.slice(0, 3), ...more, [newAppeal, x(`Possible until ${on(29, 'jan', 2027)}`, `Возможна до ${on(29, 'jan', 2027)}`, `Iespējama līdz ${on(29, 'jan', 2027, undefined, true)}`)]] }],
      acts: { revocation: toRevocation },
  });
  const unknownDecision = (act: string, why: string, arrived: string) => undecided(locale, w.pair, { crumb, frame: cloudFrame, nav: 'moderation' }, act, why, arrived);
  const states: Record<string, () => AppSpec> = {
    compose: () => ({
      ...asked(),
      blocks: [appealForm()],
      events: { late: x('Paper Lantern is chosen', 'Выбран Paper Lantern', 'Izvēlēts Paper Lantern'), 'not-sent': t.noReply },
    }),
    'not-sent': () => ({
      ...asked(),
      top: unanswered(locale, w.pair),
      blocks: [appealForm(statement)],
    }),
    // Nobody knows whether the appeal arrived, so the withdrawal holds in both cases and says so.
    'taken-back': () => ({
      title: x('Your withdrawal is recorded', 'Отзыв апелляции записан', 'Jūsu atsaukums ir ierakstīts'),
      lead: x(
        'If the appeal had already gone to a reviewer or to the hotel, they have it and are told that it is withdrawn.',
        'Если апелляция уже ушла проверяющему или отелю, она у них есть, и им сообщают, что она отозвана.',
        'Ja apelācija jau bija nonākusi pie izskatītāja vai viesnīcas, tā viņiem ir, un viņiem paziņo, ka tā atsaukta.',
      ),
      marks: [
        ...withdrawnMarks(on(29, 'dec', 2026, '13:08')).slice(0, 1),
        ...withdrawnMarks(on(29, 'dec', 2026, '13:08')).slice(2),
        [x('Disputed fact', 'Оспоренный факт', 'Apstrīdētais fakts'), x('Counted as before', 'Учитывается как раньше', 'Tiek skaitīts kā iepriekš')],
      ],
      blocks: [{ kind: 'facts', rows: [...disputed.slice(0, 1), [x('A new appeal', 'Новая апелляция', 'Jauna apelācija'), x(`Possible until ${on(21, 'jan', 2027)}`, `Возможна до ${on(21, 'jan', 2027)}`, `Iespējama līdz ${on(21, 'jan', 2027, undefined, true)}`)]] }],
      acts: { trust: toCard },
    }),
    'compose-block': () => ({ ...blockForm(), events: { 'not-sent': t.noReply } }),
    'compose-hotel': () => ({ ...hotelForm(), events: { 'not-sent': t.noReply } }),
    'hotel-not-sent': () => ({ ...hotelForm(sentText.hotel), top: unanswered(locale, w.pair) }),
    'hotel-submitted': () => ({ ...hotelFiled(), acts: { revocation: toRevocation, withdraw } }),
    'hotel-withdraw-confirm': () => ({
      ...hotelFiled(),
      dialog: { title: withdrawAsk, ends: hotelEnds },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'hotel-withdraw-not-sent': () => withdrawUnknown(APPEAL.hotel, hotelEnds),
    'hotel-withdrawn': () => ({
      ...recorded(hotel.name, on(30, 'dec', 2026, '12:40'), [...hotelRows.slice(0, 2), [x('The revocation', 'Отзыв', 'Atsaukums'), x('Stands. The appeal never touched it.', 'В силе. Апелляция его не касалась.', 'Ir spēkā. Apelācija to neskāra.')]]),
      acts: { revocation: toRevocation },
    }),
    // The refusal of Hotel Linden, not appealed so far. Its case is its own, apart from the one about the forum.
    'compose-registration': () => ({ ...registrationForm(), events: { 'not-sent': t.noReply } }),
    'registration-not-sent': () => ({ ...registrationForm(sentText.registration), top: unanswered(locale, w.pair) }),
    'registration-submitted': () => ({ ...registrationFiled(), acts: { revocations: toQueue, withdraw } }),
    'registration-withdraw-confirm': () => ({
      ...registrationFiled(),
      dialog: { title: withdrawAsk, ends: registrationEnds },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'registration-withdraw-not-sent': () => ({ ...withdrawUnknown(APPEAL.refusedHotel, registrationEnds), ...elin }),
    'registration-withdrawn': () => ({
      ...elin,
      ...recorded(hotel.name, on(30, 'dec', 2026, '12:45'), [...refusedRows(hotel.name).slice(0, 3), [x('The refusal', 'Отказ', 'Atteikums'), x('Stands. A new appeal is possible.', 'В силе. Можно подать новую апелляцию.', 'Ir spēkā. Var iesniegt jaunu apelāciju.')]]),
      acts: { revocations: toQueue },
    }),
    'registration-in-review': () => ({
      ...registrationInReview(),
      acts: { withdraw, registrations: toRegistrations },
    }),
    'registration-review-withdraw-confirm': () => ({
      ...registrationInReview(),
      dialog: { title: withdrawAsk, ends: registrationReviewEnds },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'registration-review-withdraw-not-sent': () => ({ ...withdrawUnknown(APPEAL.refusedForum, registrationReviewEnds), ...elin }),
    'registration-review-withdrawn': () => ({
      ...elin,
      title: withdrawnTitle,
      crumb: APPEAL.refusedForum,
      lead: x(
        `Case ${APPEAL.refusedForum} is closed without a decision. Ledger stays unregistered at ${forum.name}.`,
        `Дело ${APPEAL.refusedForum} закрыто без решения. Ledger на ${forum.name} по-прежнему не зарегистрирован.`,
        `Lieta ${APPEAL.refusedForum} ir slēgta bez lēmuma. Ledger ${forum.name} joprojām nav reģistrēts.`,
      ),
      marks: withdrawnMarks(on(30, 'dec', 2026, '12:50')),
      blocks: [{ kind: 'facts', rows: [...refusedRows(forum.name).slice(0, 3), [x('The refusal', 'Отказ', 'Atteikums'), x('Stays in force', 'Остаётся в силе', 'Paliek spēkā')], reviewStops] }],
      acts: { registrations: toRegistrations },
    }),
    'block-not-sent': () => ({ ...blockForm(sentText.block), top: unanswered(locale, w.pair) }),
    'block-submitted': () => ({
      title: x('The dispute is sent to the forum', 'Возражение отправлено форуму', 'Iebildums nosūtīts forumam'),
      crumb: APPEAL.block,
      lead: x(
        `${forum.name} decides and sets its own term. Until then ${forum.link} stays blocked.`,
        `Решает ${forum.name}, срок он назначает сам. До этого ${forum.link} остаётся заблокированным.`,
        `Lemj ${forum.name}, un termiņu tas nosaka pats. Līdz tam ${forum.link} paliek bloķēts.`,
      ),
      marks: [
        [x('Block', 'Блокировка', 'Bloķēšana'), ring(x('In force', 'Действует', 'Spēkā'), 'alert')],
        [x('Dispute', 'Возражение', 'Iebildums'), ring(x('Sent, not confirmed as received', 'Отправлено, получение не подтверждено', 'Nosūtīts, saņemšana nav apstiprināta'), 'open')],
        [x('Sent at', 'Отправлено', 'Nosūtīts'), on(29, 'dec', 2026, '14:15')],
      ],
      blocks: [{ kind: 'facts', rows: [youWrote(sentText.block), ...blockRows] }],
      acts: { block: toBlock },
    }),
    'block-withdrawn': () => ({
      ...recorded(forum.name, on(29, 'dec', 2026, '14:17'), [...blockRows.slice(0, 1), [x('The block', 'Блокировка', 'Bloķēšana'), x('Stays in force. A new dispute is possible.', 'Остаётся в силе. Можно подать новое возражение.', 'Paliek spēkā. Var iesniegt jaunu iebildumu.')]]),
      acts: { block: toBlock },
    }),
    'late-submitted': () => ({
      ...lateSubmitted(),
      acts: { revocation: toRevocation, withdraw },
      events: { review: x('A reviewer takes the case', 'Проверяющий берёт дело', 'Izskatītājs pieņem lietu') },
    }),
    // Before a reviewer took the case, at 13:05 of the same day.
    'late-withdraw-confirm': () => ({
      ...lateSubmitted(),
      dialog: {
        title: withdrawAsk,
        ends: lateEnds,
      },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'late-withdraw-not-sent': () => withdrawUnknown(APPEAL.late, lateEnds),
    'late-withdrawn': () => lateWithdrawn(on(30, 'dec', 2026, '12:40')),
    'late-in-review': () => ({
      ...lateInReview(),
      acts: { revocation: toRevocation, withdraw },
      events: { decided: x('The reviewer decides', 'Проверяющий принимает решение', 'Izskatītājs pieņem lēmumu') },
    }),
    'late-review-withdraw-confirm': () => ({
      ...lateInReview(),
      dialog: { title: withdrawAsk, ends: lateReviewEnds },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'late-review-withdraw-not-sent': () => withdrawUnknown(APPEAL.late, lateReviewEnds),
    'late-review-withdrawn': () => lateWithdrawn(on(30, 'dec', 2026, '13:10'), [reviewStops]),
    'late-decided': () => ({
      title: x('The appeal is accepted', 'Апелляция удовлетворена', 'Apelācija ir apmierināta'),
      crumb: APPEAL.late,
      lead: x(
        `The confirmation of ${shop.name} now counts as late. Its time is not changed, and no access came back.`,
        `Подтверждение ${shop.name} теперь считается запоздавшим. Его время не изменилось, доступ не вернулся.`,
        `${shop.name} apstiprinājums tagad tiek uzskatīts par novēlotu. Tā laiks nav mainīts, un piekļuve nav atgriezusies.`,
      ),
      marks: [
        [t.decision, main(x('Accepted', 'Удовлетворена', 'Apmierināta'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), REVIEWER],
        [x('Decided', 'Решено', 'Izlemts'), on(31, 'dec', 2026, '11:00')],
      ],
      blocks: [
        path(2),
        {
          kind: 'compare',
          caption: x('The record before and after the decision', 'Запись до и после решения', 'Ieraksts pirms un pēc lēmuma'),
          cols: [x('Before', 'До', 'Pirms'), x('Now', 'Теперь', 'Tagad')],
          same: x('Unchanged', 'Без изменений', 'Nemainās'),
          rows: [
            { term: x('Confirmation', 'Подтверждение', 'Apstiprinājums'), a: x('Lateness not named', 'Об опоздании не сказано', 'Novēlošanās nav nosaukta'), b: ring(x('Late', 'С опозданием', 'Novēlots'), 'alert'), changed: true },
            { term: x('Limit', 'Предел', 'Robeža'), both: x('30 Dec 2026, 12:00:30 EET', '30 декабря 2026, 12:00:30 EET', '2026. gada 30. decembrī, 12:00:30 EET') },
            { term: x('Confirmed', 'Подтверждено', 'Apstiprināts'), both: on(30, 'dec', 2026, '12:14') },
            { term: x('Access of Atlas', 'Доступ Atlas', 'Atlas piekļuve'), both: x('Ended at 3 of 3 services', 'Закрыт в 3 из 3 сервисов', 'Slēgta 3 no 3 pakalpojumos') },
          ],
        },
        { kind: 'facts', rows: [wroteLate, [x('An independent review', 'Независимое рассмотрение', 'Neatkarīga izskatīšana'), x(`${shop.name} may ask for one until ${on(14, 'jan', 2027)}. You got what you asked for.`, `${shop.name} может запросить его до ${on(14, 'jan', 2027)}. Ваше требование выполнено.`, `${shop.name} to var lūgt līdz ${on(14, 'jan', 2027, undefined, true)}. Jūsu prasība ir izpildīta.`)]] },
      ],
      acts: { revocation: toRevocation },
    }),
    submitted: () => ({
      title: filedTitle,
      crumb,
      lead: x(
        `Case ${APPEAL.id} is registered. A reviewer who is not you makes a first assessment by ${firstDue}.`,
        `Дело ${APPEAL.id} зарегистрировано. Проверяющий — не вы — даст первую оценку до ${firstDue}.`,
        `Lieta ${APPEAL.id} ir reģistrēta. Izskatītājs, kas neesat jūs, sniegs pirmo vērtējumu līdz ${on(30, 'dec', 2026, '13:05', true)}.`,
      ),
      marks: [
        [t.state, ring(x('Received', 'Получена', 'Saņemta'), 'open')],
        [t.nextStep, x('First assessment', 'Первая оценка', 'Pirmais vērtējums')],
        [t.due, firstDue],
      ],
      blocks: [
        path(0),
        {
          kind: 'facts',
          rows: [
            ...disputed.slice(0, 1),
            wrote,
            [x('Filed', 'Подана', 'Iesniegta'), filed],
            [x('Decision due', 'Решение до', 'Lēmums līdz'), [decisionDue, x('or the reason of a delay by then', 'или к этому сроку причина задержки', 'vai līdz tam kavēšanās iemesls')]],
            [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('The fact stays counted and is marked “disputed”. The denial stands.', 'Факт продолжает учитываться с отметкой «оспорен». Отказ остаётся в силе.', 'Fakts joprojām tiek skaitīts ar atzīmi «apstrīdēts». Atteikums paliek spēkā.')],
          ],
        },
        evidence(false),
      ],
      acts: { trust: toCard, withdraw },
      events: { review: x('A reviewer takes the case', 'Проверяющий берёт дело', 'Izskatītājs pieņem lietu') },
    }),
    'in-review': () => ({
      ...inReview(),
      acts: { trust: toCard, withdraw },
      events: {
        accepted: x('The correction is accepted', 'Исправление принято', 'Labojums ir pieņemts'),
        rejected: x('The reviewer rejects the appeal', 'Проверяющий отклоняет апелляцию', 'Izskatītājs noraida apelāciju'),
        more: x('More evidence is asked for', 'Запрошены ещё доказательства', 'Tiek lūgti vēl pierādījumi'),
      },
    }),
    'withdraw-confirm': () => ({
      ...inReview(),
      dialog: {
        title: withdrawAsk,
        ends: factEnds,
      },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'withdraw-not-sent': () => withdrawUnknown(APPEAL.id, factEnds),
    withdrawn: () => withdrawnFact(on(29, 'dec', 2026, '14:10')),
    'more-evidence': () => ({
      ...evidenceAsked(),
      blocks: [
        ...evidenceAsked().blocks,
        replyForm(),
      ],
      events: { 'not-sent': t.noReply },
    }),
    'reply-not-sent': () => ({
      title: x('Did the reply arrive?', 'Дошёл ли ответ?', 'Vai atbilde pienāca?'),
      crumb,
      lead: x('Until this is known, count on the reviewer still waiting for the file.', 'Пока это неизвестно, считайте, что проверяющий ещё ждёт файл.', 'Kamēr tas nav zināms, rēķinieties, ka izskatītājs failu vēl gaida.'),
      top: unanswered(locale, w.pair),
      marks: [
        [x('Your reply', 'Ваш ответ', 'Jūsu atbilde'), ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open')],
        [x('Count on this term', 'Ориентируйтесь на срок', 'Rēķinieties ar termiņu'), on(2, 'jan', 2027, '13:05')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('If it arrived', 'Если ответ дошёл', 'Ja atbilde pienāca'), x(`${REVIEWER} has the file and goes on with the review`, `Файл у ${REVIEWER}, проверка продолжается`, `Fails ir pie ${REVIEWER}, un pārbaude turpinās`)],
            [x('If it did not', 'Если не дошёл', 'Ja nepienāca'), x('Without a reply by the term, the case is decided on what is already there', 'Без ответа в срок дело решат по тому, что уже есть', 'Bez atbildes termiņā lietu izlemj pēc tā, kas jau ir')],
          ],
        },
        replyForm(true),
      ],
    }),
    'evidence-withdraw-confirm': () => ({
      ...evidenceAsked(),
      dialog: { title: withdrawAsk, ends: [...factEnds, fileLeft] },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'evidence-withdraw-not-sent': () => withdrawUnknown(APPEAL.id, [...factEnds, fileLeft]),
    'evidence-withdrawn': () => withdrawnFact(on(29, 'dec', 2026, '17:05'), [fileLeft]),
    'reply-added': () => ({
      title: x('Your reply is added', 'Ваш ответ добавлен', 'Jūsu atbilde ir pievienota'),
      crumb,
      lead: x(
        `${REVIEWER} has the file and goes on with the review. The decision term moved by one day.`,
        `${REVIEWER} получила файл и продолжает проверку. Срок решения сдвинулся на один день.`,
        `${REVIEWER} ir saņēmusi failu un turpina pārbaudi. Lēmuma termiņš pārcelts par vienu dienu.`,
      ),
      marks: [
        [t.state, ring(x('In review', 'На рассмотрении', 'Tiek izskatīta'), 'open')],
        [x('Your reply', 'Ваш ответ', 'Jūsu atbilde'), ring(x('Received', 'Получен', 'Saņemta'), 'held')],
        [t.due, movedDue],
      ],
      blocks: [path(1), evidence(true), { kind: 'facts', rows: [[x('Earlier term', 'Прежний срок', 'Agrākais termiņš'), decisionDue], [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('The fact is marked “disputed”, and the denial stands', 'Факт отмечен как «оспорен», отказ остаётся в силе', 'Fakts ir atzīmēts kā «apstrīdēts», un atteikums paliek spēkā')]] }],
      acts: { trust: toCard },
      events: {
        accepted: x('The correction is accepted', 'Исправление принято', 'Labojums ir pieņemts'),
        rejected: x('The reviewer rejects the appeal', 'Проверяющий отклоняет апелляцию', 'Izskatītājs noraida apelāciju'),
      },
    }),
    accepted: () => ({
      title: x('The correction is accepted', 'Исправление принято', 'Labojums ir pieņemts'),
      crumb,
      lead: x(
        `The incident is no longer counted against Atlas. ${hotel.name} confirmed that its own booking system timed out.`,
        `Инцидент больше не засчитывается Atlas. ${hotel.name} подтвердил, что произошёл тайм-аут его собственной системы бронирования.`,
        `Incidents vairs netiek pieskaitīts Atlas. ${hotel.name} apstiprināja, ka noildze radās tās pašas rezervāciju sistēmā.`,
      ),
      marks: [
        [t.decision, main(x('Accepted', 'Принято', 'Pieņemts'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), { text: REVIEWER, note: x('not the applicant', 'не заявитель', 'nav iesniedzēja') }],
        [x('Decided', 'Решено', 'Izlemts'), decided],
      ],
      blocks: [
        path(2, true),
        {
          kind: 'facts',
          rows: [
            [x('Basis', 'Основание', 'Pamats'), { text: x(`The three entries in the hotel’s log carry one key, ${APPEAL.key}: it was one request, answered late`, `Все три записи в журнале отеля — с одним ключом, ${APPEAL.key}: это один запрос с запоздалым ответом`, `Visiem trim viesnīcas žurnāla ierakstiem ir viena atslēga, ${APPEAL.key}: tas bija viens pieprasījums ar novēlotu atbildi`), note: x(`the hotel confirmed the timeout ${on(30, 'dec', 2026, '10:05')}`, `отель подтвердил тайм-аут ${on(30, 'dec', 2026, '10:05')}`, `viesnīca apstiprināja noildzi ${on(30, 'dec', 2026, '10:05')}`) }],
            [x('Correction', 'Исправление', 'Labojums'), { text: APPEAL.correction, code: true, note: x(`points to ${APPEAL.incident}, which is kept`, `ссылается на ${APPEAL.incident}, она сохранена`, `norāda uz ${APPEAL.incident}, kas ir saglabāts`) }],
            [x('Window', 'Окно', 'Logs'), x('Counted again: 0 incidents, 1 before', 'Пересчитано: 0 инцидентов, раньше 1', 'Pārrēķināts: 0 incidentu, iepriekš 1')],
            [x('The earlier denial', 'Прежний отказ', 'Agrākais atteikums'), x('Stays as decided. A new request is decided on the new facts.', 'Остаётся как принят. Новый запрос решается по новым фактам.', 'Paliek, kā pieņemts. Jaunu pieprasījumu izlemj pēc jaunajiem faktiem.')],
            [x('This decision', 'Это решение', 'Šis lēmums'), x('Grants no access by itself', 'Само доступа не даёт', 'Pats piekļuvi nedod')],
          ],
        },
        {
          kind: 'table',
          caption: x('What was sent', 'Что отправлено', 'Kas nosūtīts'),
          head: [x('Party', 'Сторона', 'Puse'), x('Sent', 'Отправлено', 'Nosūtīts'), x('When', 'Когда', 'Kad')],
          rows: [
            { cells: [x('You', 'Вы', 'Jūs'), x('The decision and its basis', 'Решение и его основание', 'Lēmums un tā pamats'), decided] },
            { cells: [hotel.name, x(`The corrected cause, so that requests of ${hotel.link} are decided on it`, `Исправленная причина, чтобы запросы ${hotel.link} решались по ней`, `Izlabotais cēlonis, lai ${hotel.link} pieprasījumus izlemtu pēc tā`), decided] },
            { cells: [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), { text: x('Nothing: none of them counted this fact', 'Ничего: никто из них не учитывал этот факт', 'Nekas: neviens no tiem šo faktu neskaitīja'), withheld: true }, x('Never', 'Никогда', 'Nekad')] },
          ],
        },
      ],
      acts: { open: { text: x('History of the recalculation', 'История пересчёта', 'Pārrēķina vēsture'), kind: 'primary' }, trust: { text: x('Open the corrected fact', 'Открыть исправленный факт', 'Atvērt izlaboto faktu'), kind: 'quiet' } },
    }),
    rejected: () => ({
      title: x('The appeal is rejected', 'Апелляция отклонена', 'Apelācija ir noraidīta'),
      crumb,
      lead: x(
        `The fact stays as recorded, and no right changed. You may ask another reviewer to look at this decision until ${on(13, 'jan', 2027)}.`,
        `Факт остаётся как записан, ни одно право не изменилось. До ${on(13, 'jan', 2027)} вы можете попросить другого проверяющего пересмотреть это решение.`,
        `Fakts paliek, kā ierakstīts, un neviena tiesība nav mainījusies. Līdz ${on(13, 'jan', 2027, undefined, true)} varat lūgt citu izskatītāju pārskatīt šo lēmumu.`,
      ),
      marks: [
        [t.decision, main(x('Rejected', 'Отклонено', 'Noraidīts'), 'over')],
        [x('Decided by', 'Решила', 'Izlēma'), REVIEWER],
        [x('Decided', 'Решено', 'Izlemts'), decided],
      ],
      blocks: [
        path(2),
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('One key, three arrivals', 'Один ключ, три прихода', 'Viena atslēga, trīs pienākšanas'), status: x('Reason', 'Причина', 'Iemesls'), by: hotel.name, note: x(`The request with the key ${APPEAL.key} reached the hotel three times in 30 seconds.`, `Запрос с ключом ${APPEAL.key} пришёл в отель три раза за 30 секунд.`, `Pieprasījums ar atslēgu ${APPEAL.key} viesnīcā pienāca trīs reizes 30 sekundēs.`) },
            { title: x('Your log shows one request', 'В вашем журнале один запрос', 'Jūsu žurnālā ir viens pieprasījums'), status: x('Reason', 'Причина', 'Iemesls'), by: x('Your evidence', 'Ваше доказательство', 'Jūsu pierādījums'), note: x('It does not show who sent the two others. The hotel confirmed a timeout, not that its own system repeated the request.', 'Он не показывает, кто отправил два других, а отель не подтвердил, что это сделала его система.', 'Tas nerāda, kas nosūtīja abus pārējos, un viesnīca neapstiprināja, ka to darīja tās sistēma.') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('The fact', 'Факт', 'Fakts'), x(`Counted until ${on(21, 'jan', 2027)}, no longer marked “disputed”`, `Учитывается до ${on(21, 'jan', 2027)}, отметка «оспорен» снята`, `Tiek skaitīts līdz ${on(21, 'jan', 2027, undefined, true)}, atzīme «apstrīdēts» noņemta`)],
            [x('An independent appeal', 'Независимая апелляция', 'Neatkarīga apelācija'), x(`${SECOND} or another reviewer decides it. ${REVIEWER} takes no part.`, `Её решает ${SECOND} или другой проверяющий. ${REVIEWER} в ней не участвует.`, `To izlemj ${SECOND} vai cits izskatītājs. ${REVIEWER} tajā nepiedalās.`)],
          ],
        },
      ],
      acts: { appeal: { text: x('Ask for independent appeal', 'К независимой апелляции', 'Lūgt neatkarīgu apelāciju'), kind: 'primary' }, denial: { text: x('Open the denial', 'Открыть отказ', 'Atvērt atteikumu'), kind: 'quiet' } },
      events: { 'not-sent': t.noReply },
    }),
    'independent-not-sent': () => ({
      title: x('Is the second appeal filed?', 'Подана ли вторая апелляция?', 'Vai otrā apelācija ir iesniegta?'),
      crumb,
      lead: x('Sending it again never opens a second case.', 'Повторная отправка не откроет второго дела.', 'Atkārtota nosūtīšana otru lietu neatver.'),
      top: unanswered(locale, w.pair, false),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Appeals', 'Что обжалуется', 'Ko pārsūdz'), x(`The rejection of ${APPEAL.id}`, `Отклонение ${APPEAL.id}`, `${APPEAL.id} noraidījums`)],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x(`${SECOND} has the case and decides it`, `Дело у ${SECOND}, решает он`, `Lieta ir pie ${SECOND}, un viņš to izlemj`)],
            [x('In both cases', 'В обоих случаях', 'Abos gadījumos'), x('The fact is counted and the denial stands', 'Факт учитывается, отказ остаётся в силе', 'Fakts tiek skaitīts, un atteikums paliek spēkā')],
          ],
        },
      ],
      acts: { appeal: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw },
    }),
    'independent-withdrawn': () => ({
      title: x('The second appeal is withdrawn', 'Вторая апелляция отозвана', 'Otrā apelācija ir atsaukta'),
      crumb,
      lead: x(
        `The rejection of ${APPEAL.id} stands. If ${SECOND} already has the appeal, he is told that it is withdrawn.`,
        `Отклонение ${APPEAL.id} остаётся в силе. Если апелляция уже у ${SECOND}, ему сообщают, что она отозвана.`,
        `${APPEAL.id} noraidījums paliek spēkā. Ja apelācija jau ir pie ${SECOND}, viņam paziņo, ka tā atsaukta.`,
      ),
      marks: withdrawnMarks(on(30, 'dec', 2026, '10:32')),
      blocks: [{ kind: 'facts', rows: [[newAppeal, x(`Possible until ${on(13, 'jan', 2027)}`, `Возможна до ${on(13, 'jan', 2027)}`, `Iespējama līdz ${on(13, 'jan', 2027, undefined, true)}`)]] }],
      acts: { back: { text: x('Open the decision', 'Открыть решение', 'Atvērt lēmumu'), kind: 'primary' } },
    }),
    independent: () => ({
      ...secondFiled(),
      acts: { trust: toCard, withdraw },
    }),
    'independent-withdraw-confirm': () => ({
      ...secondFiled(),
      dialog: { title: withdrawAsk, ends: secondEnds },
      acts: withdrawActs,
      events: { 'not-sent': t.noReply },
    }),
    'independent-withdraw-not-sent': () => withdrawUnknown(APPEAL.second, secondEnds),
    recalculated: () => ({
      title: x('History of the recalculation', 'История пересчёта', 'Pārrēķina vēsture'),
      crumb,
      lead: x(
        `Each count is kept with the facts it had. The denial of ${denied} can still be reproduced exactly as it was decided.`,
        `Каждый расчёт хранится с фактами, которые в нём были. Отказ от ${denied} по-прежнему можно воспроизвести точно так, как он был принят.`,
        `Katrs aprēķins tiek glabāts ar faktiem, kas tajā bija. ${denied} atteikumu joprojām var atkārtot tieši tā, kā tas pieņemts.`,
      ),
      blocks: [
        path(3, true),
        {
          kind: 'table',
          caption: x('Two versions of the window', 'Две версии окна', 'Divas loga versijas'),
          head: [x('Window', 'Окно', 'Logs'), x('Facts it had', 'Какие факты в нём были', 'Kādi fakti tajā bija'), x('Incidents', 'Инциденты', 'Incidenti'), x('Decided under it', 'Что по нему решено', 'Kas pēc tā izlemts')],
          num: [2],
          rows: [
            { cells: [x('Version 1', 'Версия 1', '1. versija'), { text: APPEAL.incident, code: true, note: x('cause: the agent', 'причина: агент', 'cēlonis: aģents') }, '1', x(`The denial of ${denied}`, `Отказ от ${denied}`, `${denied} atteikums`)] },
            { cells: [{ text: x('Version 2', 'Версия 2', '2. versija'), tone: 'lit', note: x('in force', 'действует', 'spēkā') }, { text: APPEAL.correction, code: true, note: x('cause: the provider', 'причина: провайдер', 'cēlonis: pakalpojuma sniedzējs') }, '0', x('Nothing yet', 'Пока ничего', 'Vēl nekas')] },
          ],
        },
        {
          kind: 'history',
          items: [
            { time: on(22, 'dec', 2026, '18:04'), who: hotel.name, what: x(`Recorded the incident ${APPEAL.incident}.`, `Записал инцидент ${APPEAL.incident}.`, `Ierakstīja incidentu ${APPEAL.incident}.`) },
            { time: on(22, 'dec', 2026, '18:05'), who: 'PactLatch', what: x(`The same event ${APPEAL.event} arrived again and was not counted twice.`, `То же событие ${APPEAL.event} пришло повторно и дважды не учтено.`, `Tas pats notikums ${APPEAL.event} pienāca vēlreiz un netika skaitīts divreiz.`) },
            { time: denied, who: hotel.name, what: x('Denied a reservation under version 1 of the window.', 'Отклонил бронирование по версии 1 окна.', 'Noraidīja rezervāciju pēc loga 1. versijas.') },
            { time: filed, who: PEOPLE.owner, what: x(`Filed the appeal ${APPEAL.id}.`, `Подал апелляцию ${APPEAL.id}.`, `Iesniedza apelāciju ${APPEAL.id}.`) },
            { time: decided, who: REVIEWER, what: x('Accepted the correction of the cause.', 'Приняла исправление причины.', 'Pieņēma cēloņa labojumu.') },
            { time: decided, who: 'PactLatch', what: x('Counted the window again as version 2 and told the hotel.', 'Пересчитал окно как версию 2 и сообщил отелю.', 'Pārrēķināja logu kā 2. versiju un paziņoja viesnīcai.') },
          ],
        },
      ],
      acts: { trust: { text: x('Open the corrected fact', 'Открыть исправленный факт', 'Atvērt izlaboto faktu'), kind: 'quiet' } },
    }),
    'reviewer-first': () => ({
      ...review(true),
      acts: {
        ask: { text: x('Ask for more evidence', 'Запросить доказательства', 'Lūgt pierādījumus'), kind: 'primary', says: x('The applicant is asked, and the term moves by the days the reply takes.', 'Заявителю отправляют запрос, срок сдвигается на дни ответа.', 'Iesniedzējam nosūta lūgumu, un termiņš pārceļas par atbildes dienām.') },
        queue: { text: x('Back to the queue', 'К очереди', 'Atpakaļ pie rindas'), says: x('The case stays yours and undecided.', 'Дело остаётся у вас, решения пока нет.', 'Lieta paliek pie jums, lēmuma vēl nav.') },
      },
      events: { replied: x('The applicant replies', 'Заявитель отвечает', 'Iesniedzējs atbild') },
    }),
    'reviewer-view': () => ({
      ...review(),
      acts: {
        accept: { text: x('Accept the correction', 'Принять исправление', 'Pieņemt labojumu'), kind: 'primary', says: x('The cause is corrected, the window is counted again, and both sides are told.', 'Причина исправляется, окно пересчитывается, обеим сторонам сообщают.', 'Cēlonis tiek izlabots, logs pārrēķināts, un abām pusēm paziņo.') },
        reject: { text: x('Reject the appeal', 'Отклонить апелляцию', 'Noraidīt apelāciju'), says: x('The fact stays. The applicant gets your reasons and may ask another reviewer.', 'Факт остаётся. Заявитель получает ваши причины и может обратиться к другому проверяющему.', 'Fakts paliek. Iesniedzējs saņem jūsu iemeslus un var vērsties pie cita izskatītāja.') },
      },
    }),
    'accept-confirm': () => ({
      ...review(),
      dialog: {
        title: x('Accept the correction?', 'Принять исправление?', 'Pieņemt labojumu?'),
        ends: [
          [x('The incident', 'Инцидент', 'Incidents'), x('No longer counted against the agent', 'Больше не засчитывается агенту', 'Vairs netiek pieskaitīts aģentam')],
          [x('The first record', 'Первая запись', 'Pirmais ieraksts'), x('Kept, with a link to the correction', 'Сохраняется со ссылкой на исправление', 'Tiek saglabāts ar saiti uz labojumu')],
          [x('Access', 'Доступ', 'Piekļuve'), x('None is granted', 'Никакой не выдаётся', 'Netiek piešķirta')],
        ],
        field: reasonField,
      },
      acts: { confirm: { text: x('Accept the correction', 'Принять исправление', 'Pieņemt labojumu'), kind: 'ink' }, cancel: goBack },
      events: { 'not-sent': t.noReply },
    }),
    'accept-not-sent': () =>
      unknownDecision(
        x('Accept the correction', 'Принять исправление', 'Pieņemt labojumu'),
        x(`The three entries carry one key, ${APPEAL.key}: one request, answered late.`, `Все три записи — с одним ключом, ${APPEAL.key}: один запрос с запоздалым ответом.`, `Visiem trim ierakstiem ir viena atslēga, ${APPEAL.key}: viens pieprasījums ar novēlotu atbildi.`),
        x('The incident no longer counts, and both sides are told', 'Инцидент больше не засчитывается, обеим сторонам сообщено', 'Incidents vairs netiek skaitīts, un abām pusēm paziņots'),
      ),
    'reject-confirm': () => ({
      ...review(),
      dialog: {
        title: x('Reject the appeal?', 'Отклонить апелляцию?', 'Noraidīt apelāciju?'),
        ends: [
          [x('The fact', 'Факт', 'Fakts'), x('Stays counted; the mark “disputed” goes', 'Продолжает учитываться; отметка «оспорен» снимается', 'Joprojām tiek skaitīts; atzīme «apstrīdēts» tiek noņemta')],
          [x('The applicant', 'Заявитель', 'Iesniedzējs'), x(`May ask another reviewer until ${on(13, 'jan', 2027)}`, `Может обратиться к другому проверяющему до ${on(13, 'jan', 2027)}`, `Var vērsties pie cita izskatītāja līdz ${on(13, 'jan', 2027, undefined, true)}`)],
        ],
        field: reasonField,
      },
      acts: { confirm: { text: x('Reject the appeal', 'Отклонить апелляцию', 'Noraidīt apelāciju'), kind: 'ink' }, cancel: goBack },
      events: { 'not-sent': t.noReply },
    }),
    'reject-not-sent': () =>
      unknownDecision(
        x('Reject the appeal', 'Отклонить апелляцию', 'Noraidīt apelāciju'),
        x('Nothing shows who sent the two other requests.', 'Ничто не показывает, кто отправил два других запроса.', 'Nekas nerāda, kas nosūtīja divus pārējos pieprasījumus.'),
        x('The fact stays counted, and both sides are told', 'Факт продолжает учитываться, обеим сторонам сообщено', 'Fakts joprojām tiek skaitīts, un abām pusēm paziņots'),
      ),
    'decision-withdrawn': () => ({
      title: x('Your withdrawal is recorded', 'Отзыв решения записан', 'Lēmuma atsaukums ir ierakstīts'),
      crumb,
      frame: cloudFrame,
      nav: 'moderation',
      lead: x(
        'The case is open and waits for a decision. If the first one had arrived, both sides have it and are told that it is withdrawn.',
        'Дело открыто и ждёт решения. Если первое решение дошло, обе стороны его получили и узнают, что оно отозвано.',
        'Lieta ir atvērta un gaida lēmumu. Ja pirmais lēmums pienāca, abas puses to ir saņēmušas un uzzinās, ka tas atsaukts.',
      ),
      marks: [
        [t.decision, main(x('Withdrawn', 'Отозвано', 'Atsaukts'), 'over')],
        [x('Withdrawn at', 'Отозвано', 'Atsaukts'), on(30, 'dec', 2026, '10:17')],
        [x('Decision due', 'Решение до', 'Lēmums līdz'), movedDue],
      ],
      blocks: [{ kind: 'facts', rows: disputed.slice(0, 2) }],
      acts: { back: { text: x('Open the case', 'Открыть дело', 'Atvērt lietu'), kind: 'primary' } },
    }),
    'ask-confirm': () => ({
      ...review(true),
      dialog: {
        title: x('Ask the applicant for more?', 'Запросить у заявителя ещё?', 'Lūgt iesniedzējam vēl?'),
        ends: [
          [x('The decision term', 'Срок решения', 'Lēmuma termiņš'), x('Moves by the days the reply takes', 'Сдвигается на дни ответа', 'Pārceļas par atbildes dienām')],
          [hotel.name, x('Is not told', 'Не уведомляется', 'Netiek informēta')],
        ],
        field: { label: x('What you need, and why', 'Что нужно и зачем', 'Kas vajadzīgs un kāpēc'), area: true },
      },
      acts: { confirm: { text: x('Send the request', 'Отправить запрос', 'Nosūtīt lūgumu'), kind: 'primary' }, cancel: goBack },
      events: { 'not-sent': t.noReply },
    }),
    'ask-not-sent': () => ({
      title: x('Was the applicant asked?', 'Запрошен ли заявитель?', 'Vai iesniedzējam ir lūgts?'),
      crumb,
      frame: cloudFrame,
      nav: 'moderation',
      lead: x('Until this is known, count on the decision term as it was.', 'Пока это неизвестно, считайте срок решения прежним.', 'Kamēr tas nav zināms, rēķinieties ar iepriekšējo lēmuma termiņu.'),
      top: unanswered(locale, w.pair),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('You ask for', 'Вы запрашиваете', 'Jūs lūdzat'), x('The request log, 18:00 to 18:10 EET', 'Журнал запросов, 18:00–18:10 EET', 'Pieprasījumu žurnāls, 18:00–18:10 EET')],
            [x('If it arrived', 'Если запрос дошёл', 'Ja pieprasījums pienāca'), x('The applicant has it, and the term moves by the days the reply takes', 'Он у заявителя, и срок сдвигается на дни ответа', 'Tas ir pie iesniedzēja, un termiņš pārceļas par atbildes dienām')],
          ],
        },
      ],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt pieprasījumu'), kind: 'quiet' } },
    }),
    'ask-withdrawn': () => ({
      title: x('The request is withdrawn', 'Запрос отозван', 'Pieprasījums ir atsaukts'),
      crumb,
      frame: cloudFrame,
      nav: 'moderation',
      lead: x('The decision term does not move. If the applicant had the request, they are told that it is withdrawn.', 'Срок решения не сдвигается. Если запрос дошёл до заявителя, ему сообщают, что он отозван.', 'Lēmuma termiņš nepārceļas. Ja pieprasījums bija pie iesniedzēja, viņam paziņo, ka tas atsaukts.'),
      marks: [
        [x('Request', 'Запрос', 'Pieprasījums'), ring(x('Withdrawn', 'Отозван', 'Atsaukts'), 'over')],
        [x('Recorded at', 'Записано', 'Ierakstīts'), on(29, 'dec', 2026, '16:32')],
      ],
      blocks: [{ kind: 'facts', rows: disputed.slice(0, 2) }],
      acts: { back: { text: x('Open the case', 'Открыть дело', 'Atvērt lietu'), kind: 'primary' } },
    }),
  };
  return states[state]?.();
};

const packet: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const crumb = IDS.packet;
  const air = airline.name;
  const agreed = money(NOW.total, locale);
  const charged = money(CHARGED, locale);
  const openUntil = on(30, 'dec', 2026, '15:30');
  const openTill = on(30, 'dec', 2026, '15:30', true);
  const exportedAt = on(29, 'dec', 2026, '15:30');
  const downloaded = on(29, 'dec', 2026, '16:02');
  const observed = on(29, 'dec', 2026, '14:13');
  const path = (n: number): Block => ({ kind: 'steps', label: x('Steps of a packet', 'Шаги досье', 'Paketes soļi'), items: [x('Recipient and purpose', 'Получатель и цель', 'Saņēmējs un mērķis'), x('Fields', 'Поля', 'Lauki'), x('Recipient’s view', 'Вид получателя', 'Saņēmēja skats'), x('Export', 'Выгрузка', 'Eksports')], at: n });
  const v = {
    integrity: x('Integrity', 'Целостность', 'Integritāte'),
    source: x('Trust in the source', 'Доверие к источнику', 'Uzticēšanās avotam'),
    complete: x('Completeness', 'Полнота', 'Pilnīgums'),
    fresh: x('Freshness', 'Свежесть', 'Svaigums'),
    result: x('Result', 'Результат', 'Rezultāts'),
  };
  // The five verdicts, always in this order and never merged. A state changes only the verdict it is about.
  const five = (over: Partial<Record<keyof typeof v, Cell>> = {}): Marks => [
    [v.integrity, over.integrity ?? ring(x('Intact', 'Не нарушена', 'Nav bojāta'), 'held')],
    [v.source, over.source ?? ring(x('Key in the trust set', 'Ключ есть в доверенном наборе', 'Atslēga ir uzticamības kopā'), 'held')],
    [v.complete, over.complete ?? ring(x('1 original missing', 'Нет 1 оригинала', 'Trūkst 1 oriģināla'), 'alert')],
    [v.fresh, over.fresh ?? ring(x(`Charge read ${observed}`, `Списание прочитано ${observed}`, `Maksājums nolasīts ${observed}`), 'open')],
    [v.result, over.result ?? ring(x('Differs from agreed', 'Отличается от согласованного', 'Atšķiras no saskaņotā'), 'alert')],
  ];
  const signature: Rows[number] = [x('What a valid signature shows', 'Что показывает верная подпись', 'Ko rāda derīgs paraksts'), x('Who signed, and that nothing changed since. Not that the recorded fact was true.', 'Кто подписал и что с тех пор ничего не изменено. Но не то, что записанный факт был верен.', 'Kas parakstīja un ka kopš tā laika nekas nav mainīts. Nevis to, ka ierakstītais fakts bija patiess.')];
  const noRecall: Block = {
    kind: 'notice',
    title: x('A downloaded copy cannot be recalled', 'Скачанную копию нельзя отозвать', 'Lejupielādētu kopiju nevar atsaukt'),
    text: x('Withdrawing the packet stops new downloads. A copy already taken stays with its holder.', 'Отзыв досье прекращает новые скачивания. Уже взятая копия остаётся у того, кто её получил.', 'Paketes atsaukšana pārtrauc jaunas lejupielādes. Jau paņemta kopija paliek pie tās turētāja.'),
  };
  // The owner chooses from the owner's copy. The preview shows the recipient's copy, which names no other service.
  const lists = packetLists(locale, charged);
  const theirs = packetLists(locale, charged, 'recipient');
  const statements = (all: Statement[]): Block => ({
    kind: 'table',
    caption: x('In the packet, 9 statements', 'В досье, 9 утверждений', 'Paketē, 9 apgalvojumi'),
    head: [x('Field', 'Поле', 'Lauks'), x('Stated by', 'Кто утверждает', 'Kas apgalvo'), x('Value', 'Значение', 'Vērtība')],
    rows: all.map((each) => ({ cells: [each.name, each.by, { text: each.value, code: each.code, tone: each.disputed ? 'alert' : undefined, part: each.read }] })),
  });
  const inside = statements(lists.statements);
  const leftOut: Block = {
    kind: 'table',
    caption: x('Left out, 3 fields', 'Исключено, 3 поля', 'Izslēgts, 3 lauki'),
    head: [x('Field', 'Поле', 'Lauks'), x('Why it is left out', 'Почему исключено', 'Kāpēc izslēgts')],
    rows: lists.leftOut.map((each) => ({ cells: [{ text: each.name, withheld: true }, each.why] })),
  };
  const scope: Rows = [
    [x('Recipient', 'Получатель', 'Saņēmējs'), { text: air, note: airline.domain }],
    [x('Purpose', 'Цель', 'Mērķis'), x('Settle this dispute', 'Разрешить этот спор', 'Atrisināt šo strīdu')],
    [x('Download open for', 'Выгрузка доступна', 'Lejupielāde pieejama'), x('24 hours after the export', '24 часа после выгрузки', '24 stundas pēc eksporta')],
  ];
  const toExport = { text: x('Back to the export', 'К выгрузке', 'Atpakaļ pie eksporta'), kind: 'quiet' as const };
  const toDispute = { text: x('Back to the dispute', 'Назад к спору', 'Atpakaļ pie strīda'), kind: 'quiet' as const };
  // What the owner states and may correct; every other statement belongs to its own source.
  const mine = x(`The charge: ${charged} against ${agreed} agreed`, `Списание: ${charged} при согласованных ${agreed}`, `Maksājums: ${charged}, saskaņots ${agreed}`);
  const corrected = x(`The charge: ${charged} against ${agreed} agreed. I never approved the ${money(DELTA, locale)}.`, `Списание: ${charged} при согласованных ${agreed}. ${money(DELTA, locale)} я не одобрял.`, `Maksājums: ${charged}, saskaņots ${agreed}. ${money(DELTA, locale)} es neapstiprināju.`);
  // taken: the packet as it stands after the recipient downloaded it once.
  const sent = (taken = false): AppSpec => ({
      title: x('The packet is exported', 'Досье выгружено', 'Pakete ir eksportēta'),
      crumb,
      lead: x(
        `${air} can download it until ${openUntil}. After the first download neither you nor PactLatch can take that copy back.`,
        `${air} может скачать его до ${openUntil}. После первого скачивания ни вы, ни PactLatch не сможете вернуть эту копию.`,
        `${air} var to lejupielādēt līdz ${openTill}. Pēc pirmās lejupielādes ne jūs, ne PactLatch šo kopiju nevarēs atgūt.`,
      ),
      marks: five(),
      blocks: [
        path(3),
        {
          kind: 'facts',
          rows: [
            [x('File', 'Файл', 'Fails'), [id(PACKET.file), id(PACKET.digest)]],
            [x('Inside', 'Внутри', 'Saturs'), x('manifest.json, 9 statements, 3 named omissions, what a check needs, and a page to read and print', 'manifest.json, 9 утверждений, 3 названных исключения, материалы для проверки и страница для чтения и печати', 'manifest.json, 9 apgalvojumi, 3 nosaukti izņēmumi, pārbaudes materiāli un lapa lasīšanai un drukai')],
            ...scope.slice(0, 2),
            [x('Exported', 'Выгружено', 'Eksportēts'), exportedAt],
            [x('Downloads', 'Скачивания', 'Lejupielādes'), taken ? { text: '1', note: downloaded } : ring(x('None yet', 'Пока нет', 'Vēl nav'), 'open')],
            [x('Checked offline', 'Проверка без сети', 'Pārbaude bez tīkla'), x('Five verdicts, each on its own. The file is never uploaded.', 'Пять вердиктов, каждый отдельно. Файл никуда не загружается.', 'Pieci spriedumi, katrs atsevišķi. Fails nekur netiek augšupielādēts.')],
            signature,
          ],
        },
        noRecall,
        inside,
        leftOut,
      ],
  });
  const states: Record<string, () => AppSpec> = {
    'recipient-purpose': () => ({
      title: x('Who gets the packet, and why', 'Кому и зачем досье', 'Kam un kāpēc pakete'),
      crumb,
      lead: x(
        'One packet goes to one recipient for one purpose. The smallest set of fields for that purpose is proposed at the next step.',
        'Одно досье получает один получатель для одной цели. Наименьший набор полей для этой цели будет предложен на следующем шаге.',
        'Viena pakete nonāk pie viena saņēmēja vienam mērķim. Mazākais lauku kopums šim mērķim tiks piedāvāts nākamajā solī.',
      ),
      blocks: [
        path(0),
        {
          kind: 'form',
          action: w.to('continue'),
          submit: x('Propose the fields', 'Предложить поля', 'Piedāvāt laukus'),
          cancel: { text: x('Back to the dispute', 'Назад к спору', 'Atpakaļ pie strīda'), href: w.to('back'), kind: 'quiet' },
          fields: [
            { name: 'operation', label: x('Operation', 'Операция', 'Operācija'), value: IDS.operation, readonly: true, code: true, hint: x(`Set by the dispute ${IDS.dispute}.`, `Задана спором ${IDS.dispute}.`, `Nosaka strīds ${IDS.dispute}.`) },
            { name: 'recipient', label: x('Recipient', 'Получатель', 'Saņēmējs'), value: 'air', choices: [['air', air, x(`The service of this operation, at ${airline.domain}.`, `Сервис этой операции, ${airline.domain}.`, `Šīs operācijas pakalpojums, ${airline.domain}.`)], ['other', x('Another recipient', 'Другой получатель', 'Cits saņēmējs'), x('You name one address. The packet is made for that address only.', 'Вы называете один адрес. Досье готовится только для него.', 'Jūs nosaucat vienu adresi. Pakete tiek sagatavota tikai tai.')]] },
            { name: 'address', label: x('Address of another recipient', 'Адрес другого получателя', 'Cita saņēmēja adrese'), type: 'email', hint: x(`Leave it empty for ${air}.`, `Для ${air} оставьте пустым.`, `Ja saņēmējs ir ${air}, atstājiet tukšu.`) },
            { name: 'purpose', label: x('Purpose', 'Цель', 'Mērķis'), value: 'dispute', choices: [['dispute', x('Settle this dispute', 'Разрешить этот спор', 'Atrisināt šo strīdu'), x(`The charge of ${charged} against ${agreed} agreed.`, `Списание ${charged} при согласованных ${agreed}.`, `Maksājums ${charged}, saskaņots ${agreed}.`)], ['refund', x('Ask for a refund', 'Запросить возврат', 'Lūgt atmaksu'), x('Adds the payment reference and nothing else.', 'Добавляет номер платежа и больше ничего.', 'Pievieno maksājuma atsauci un neko citu.')]] },
            { name: 'term', label: x('Download open for', 'Выгрузка доступна', 'Lejupielāde pieejama'), value: x('24 hours', '24 часа', '24 stundas'), readonly: true, hint: x('The default of this installation.', 'Значение по умолчанию для этой установки.', 'Šīs instalācijas noklusējums.') },
          ],
        },
      ],
    }),
    fields: () => ({
      title: x('Nine fields in, three left out', 'Девять полей входят, три исключены', 'Deviņi lauki iekļauti, trīs izslēgti'),
      crumb,
      lead: x(
        `These nine statements are enough to settle the dispute with ${air}. What is left out is named, so the recipient knows it was deliberate.`,
        `Этих девяти утверждений достаточно, чтобы разрешить спор с ${air}. Исключённое названо, поэтому получатель знает, что это сделано намеренно.`,
        `Ar šiem deviņiem apgalvojumiem pietiek, lai atrisinātu strīdu ar ${air}. Izslēgtais ir nosaukts, tāpēc saņēmējs zina, ka tas darīts apzināti.`,
      ),
      blocks: [
        path(1),
        inside,
        leftOut,
        { kind: 'facts', rows: [[x('The set', 'Набор', 'Kopa'), x('Follows from the recipient and the purpose. Change either, and another set is proposed.', 'Следует из получателя и цели. Измените одно из них, и будет предложен другой набор.', 'Izriet no saņēmēja un mērķa. Mainiet vienu no tiem, un tiks piedāvāta cita kopa.')], [x('The original receipt', 'Оригинал квитанции', 'Kvīts oriģināls'), x('Not changed. The packet is a derived statement, signed with the list of what it leaves out.', 'Не меняется. Досье — производное утверждение, подписанное вместе со списком исключённого.', 'Netiek mainīts. Pakete ir atvasināts apgalvojums, parakstīts kopā ar izslēgtā sarakstu.')]] },
      ],
      acts: { preview: { text: x(`Preview as ${air}`, `Показать глазами ${air}`, `Skatīt kā ${air}`), kind: 'primary' }, back: { text: x('Change recipient or purpose', 'Изменить получателя или цель', 'Mainīt saņēmēju vai mērķi'), kind: 'quiet' } },
    }),
    'recipient-view': () => ({
      title: x(`What ${air} will get`, `Что получит ${air}`, `Ko saņems ${air}`),
      crumb,
      lead: x(
        'This is the packet exactly as it will be exported. It covers one operation and names no other service.',
        'Это досье в точности таким, каким оно будет выгружено. Оно охватывает одну операцию и не называет других сервисов.',
        'Šī ir pakete tieši tāda, kāda tā tiks eksportēta. Tā aptver vienu operāciju un nenosauc citus pakalpojumus.',
      ),
      blocks: [
        path(2),
        { kind: 'facts', rows: scope },
        statements(theirs.statements),
        {
          kind: 'facts',
          rows: [
            [x('Left out, 3', 'Исключено, 3', 'Izslēgts, 3'), theirs.leftOut.map((each) => each.name)],
            [x('Preview and export', 'Предпросмотр и выгрузка', 'Priekšskatījums un eksports'), { text: x('The same bytes', 'Одни и те же байты', 'Tie paši baiti'), note: PACKET.digest }],
            [x('Your right to export', 'Ваше право на выгрузку', 'Jūsu tiesības eksportēt'), x('Checked now, and checked again at the export', 'Проверено сейчас и будет проверено снова при выгрузке', 'Pārbaudītas tagad un tiks pārbaudītas vēlreiz eksportējot')],
          ],
        },
        noRecall,
      ],
      acts: { export: { text: x(`Export for ${air}`, `Выгрузить для ${air}`, `Eksportēt ${air}`), kind: 'primary' }, back: { text: x('Back to the fields', 'К полям', 'Atpakaļ pie laukiem'), kind: 'quiet' } },
      events: { 'right-closed': x('Your right was closed', 'Ваше право закрыто', 'Jūsu tiesības ir slēgtas'), 'not-sent': t.noReply },
    }),
    'not-sent': () => ({
      title: x(`Export for ${air}`, `Выгрузка для ${air}`, `Eksports ${air}`),
      crumb,
      lead: x(
        `If the export arrived, ${air} can already download the packet. If not, nothing left PactLatch.`,
        `Если запрос на выгрузку дошёл, ${air} уже может скачать досье. Если нет, PactLatch ничего не передал.`,
        `Ja eksporta pieprasījums pienāca, ${air} jau var lejupielādēt paketi. Ja nē, PactLatch neko nav nodevis.`,
      ),
      top: unanswered(locale, w.pair),
      blocks: [path(2), { kind: 'facts', rows: [...scope, [x('Digest', 'Дайджест', 'Kontrolsumma'), id(PACKET.digest)]] }],
      acts: { export: { text: x('Export it again', 'Выгрузить ещё раз', 'Eksportēt vēlreiz'), kind: 'primary' }, withdraw: { text: x('Stop the release', 'Прекратить выдачу', 'Pārtraukt izsniegšanu'), kind: 'quiet' } },
    }),
    // Nobody knows whether the export had arrived, so nothing is said about copies.
    'release-stopped': () => ({
      title: x('The stop is recorded', 'Прекращение выдачи записано', 'Izsniegšanas pārtraukšana ierakstīta'),
      crumb,
      lead: x(
        `If the export had arrived, ${air} is told that the packet is withdrawn, and a new download is refused.`,
        `Если выгрузка состоялась, ${air} узнает, что досье отозвано, а новое скачивание отклоняется.`,
        `Ja eksports bija noticis, ${air} uzzinās, ka pakete ir atsaukta, un jauna lejupielāde tiek noraidīta.`,
      ),
      marks: [
        [x('New downloads', 'Новые скачивания', 'Jaunas lejupielādes'), main(x('Refused', 'Отклоняются', 'Tiek noraidītas'), 'over')],
        [x('Stopped at', 'Прекращено', 'Pārtraukta'), on(29, 'dec', 2026, '15:33')],
        [x('Copies taken', 'Взято копий', 'Paņemtās kopijas'), ring(x('Not known yet', 'Пока неизвестно', 'Vēl nav zināms'), 'open')],
      ],
      blocks: [{ kind: 'facts', rows: [...scope.slice(0, 2), [x('A copy taken before', 'Копия, взятая раньше', 'Agrāk paņemta kopija'), x(`Stays with ${air}`, `Остаётся у ${air}`, `Paliek pie ${air}`)]] }],
      acts: { new: { text: x('Assemble a new packet', 'Собрать новое досье', 'Sagatavot jaunu paketi'), kind: 'primary' }, dispute: toDispute },
    }),
    exported: () => ({
      ...sent(),
      actsAt: 'head',
      acts: {
        verify: { text: x('Check the packet offline', 'Проверить досье без сети', 'Pārbaudīt paketi bez tīkla'), kind: 'primary' },
        print: { text: x('Open the printed page', 'Открыть печатную страницу', 'Atvērt drukas lapu'), kind: 'quiet' },
        correct: { text: x('Prepare a correction', 'Подготовить исправление', 'Sagatavot labojumu'), kind: 'quiet' },
        withdraw: { text: x('Stop further downloads', 'Прекратить выдачу', 'Pārtraukt izsniegšanu'), kind: 'quiet' },
      },
      events: { expired: x('24 hours pass', 'Проходят 24 часа', 'Paiet 24 stundas') },
    }),
    'withdraw-confirm': () => ({
      ...sent(true),
      dialog: {
        title: x(`Stop the release of ${IDS.packet}?`, `Прекратить выдачу ${IDS.packet}?`, `Pārtraukt ${IDS.packet} izsniegšanu?`),
        ends: [
          [x('New downloads', 'Новые скачивания', 'Jaunas lejupielādes'), x('Refused at once', 'Сразу отклоняются', 'Uzreiz tiek noraidītas')],
          [x('A copy already taken', 'Уже взятая копия', 'Jau paņemta kopija'), x(`Stays with ${air}`, `Остаётся у ${air}`, `Paliek pie ${air}`)],
          [x('To release it again', 'Чтобы выдать снова', 'Lai izsniegtu atkal'), x('A new packet is needed', 'Нужно новое досье', 'Vajadzīga jauna pakete')],
        ],
      },
      acts: {
        confirm: { text: x('Stop further downloads', 'Прекратить выдачу', 'Pārtraukt izsniegšanu'), kind: 'ink' },
        cancel: { text: x('Keep it open', 'Оставить доступным', 'Atstāt pieejamu'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': t.noReply },
    }),
    'stop-not-sent': () => ({
      title: x('Is the release stopped?', 'Прекращена ли выдача?', 'Vai izsniegšana ir pārtraukta?'),
      crumb,
      lead: x(
        `Until the stop is confirmed, count on ${air} being able to download the packet.`,
        `Пока прекращение не подтверждено, считайте, что ${air} может скачать досье.`,
        `Kamēr pārtraukšana nav apstiprināta, rēķinieties, ka ${air} paketi var lejupielādēt.`,
      ),
      top: unanswered(locale, w.pair, false),
      blocks: [{ kind: 'facts', rows: [...scope.slice(0, 2), [x('A copy already taken', 'Уже взятая копия', 'Jau paņemta kopija'), { text: x(`Stays with ${air}`, `Остаётся у ${air}`, `Paliek pie ${air}`), note: downloaded }]] }],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' } },
    }),
    'correction-draft': () => ({
      title: x('Prepare a correction', 'Подготовить исправление', 'Sagatavot labojumu'),
      crumb,
      lead: x(
        `A correction is a new packet that points to ${IDS.packet}. The first one is not changed.`,
        `Исправление — это новое досье со ссылкой на ${IDS.packet}. Первое не меняется.`,
        `Labojums ir jauna pakete ar norādi uz ${IDS.packet}. Pirmā netiek mainīta.`,
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('issue'),
          submit: x('Go to the confirmation', 'К подтверждению', 'Uz apstiprinājumu'),
          cancel: w.link('back', toExport.text, 'quiet'),
          note: x('You correct only what you stated yourself. The other 8 statements are read again from their sources.', 'Вы исправляете только собственное утверждение. Остальные 8 читаются заново из своих источников.', 'Jūs labojat tikai savu apgalvojumu. Pārējos 8 nolasa no jauna no to avotiem.'),
          fields: [
            { name: 'statement', label: x('Your statement now', 'Ваше утверждение сейчас', 'Jūsu apgalvojums tagad'), readonly: true, value: mine },
            { name: 'value', label: x('What it should say', 'Как должно быть', 'Kā jābūt'), required: true, area: true, value: corrected },
            { name: 'reason', label: t.reason, required: true, area: true, hint: x('The recipient reads it.', 'Её прочтёт получатель.', 'To izlasīs saņēmējs.') },
          ],
        },
      ],
    }),
    'correction-confirm': () => ({
      ...sent(true),
      dialog: {
        title: x('Issue the correction?', 'Выпустить исправление?', 'Izdot labojumu?'),
        ends: [
          [x('Your statement', 'Ваше утверждение', 'Jūsu apgalvojums'), corrected],
          [x('The other 8', 'Остальные 8', 'Pārējie 8'), x('Read again from their sources', 'Читаются заново из своих источников', 'Tiek nolasīti no jauna no avotiem')],
          [IDS.packet, x('Stays as it is', 'Остаётся как есть', 'Paliek, kā ir')],
          [air, x('Is notified. An issued correction cannot be removed.', 'Получает уведомление. Выпущенное исправление нельзя удалить.', 'Saņem paziņojumu. Izdotu labojumu nevar dzēst.')],
        ],
      },
      acts: {
        confirm: { text: x('Issue the correction', 'Выпустить исправление', 'Izdot labojumu'), kind: 'ink' },
        cancel: { text: x('Go back', 'Вернуться', 'Atgriezties'), kind: 'quiet', focus: true },
      },
      events: { 'not-sent': t.noReply },
    }),
    'correction-not-sent': () => ({
      title: x('Is the correction issued?', 'Выпущено ли исправление?', 'Vai labojums ir izdots?'),
      crumb,
      lead: x(
        'Sending it again never makes a second correction. An issued one stays: to change it, issue another.',
        'Повторная отправка не создаст второго исправления. Выпущенное остаётся: чтобы изменить его, выпустите новое.',
        'Atkārtota nosūtīšana otru labojumu neizveido. Izdotais paliek: lai to mainītu, izdodiet jaunu.',
      ),
      top: unanswered(locale, w.pair),
      blocks: [{ kind: 'facts', rows: [[x('Your statement', 'Ваше утверждение', 'Jūsu apgalvojums'), corrected], [x('The first packet', 'Первое досье', 'Pirmā pakete'), { text: IDS.packet, code: true, note: x('not changed', 'не изменено', 'nav mainīta') }]] }],
      acts: { confirm: { text: x('Send it again', 'Отправить ещё раз', 'Nosūtīt vēlreiz'), kind: 'ink' } },
    }),
    'no-rights': () => ({
      title: x('The export was refused', 'В выгрузке отказано', 'Eksports ir atteikts'),
      crumb,
      lead: x(
        `Atlas passed to ${PEOPLE.receiver} at 15:24 EET, after your preview. The export checked your right again, and nothing left.`,
        `Atlas перешёл к ${PEOPLE.receiver} в 15:24 EET, уже после вашего предпросмотра. При выгрузке право проверили снова, и ничего не передано.`,
        `Atlas pārgāja pie ${PEOPLE.receiver} 15:24 EET, jau pēc jūsu priekšskatījuma. Eksportējot tiesības pārbaudīja vēlreiz, un nekas nav nodots.`,
      ),
      marks: [
        [x('At the preview', 'При предпросмотре', 'Priekšskatījumā'), ring(x('Allowed, 15:20 EET', 'Разрешено, 15:20 EET', 'Atļauts, 15:20 EET'), 'held')],
        [x('At the export', 'При выгрузке', 'Eksportējot'), ring(x('Refused, 15:26 EET', 'Отказано, 15:26 EET', 'Atteikts, 15:26 EET'), 'over')],
        [x('Left PactLatch', 'Покинуло PactLatch', 'Atstāja PactLatch'), t.nothing],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.reason, { text: x('The records of the operation moved with the agent', 'Записи операции перешли вместе с агентом', 'Operācijas ieraksti pārgāja kopā ar aģentu'), note: 'scope_insufficient' }],
            [x('The draft packet', 'Черновик досье', 'Paketes melnraksts'), x('Deleted. No file was made.', 'Удалён. Файл не создавался.', 'Dzēsts. Fails netika izveidots.')],
            [x('Who may export now', 'Кто может выгрузить теперь', 'Kas tagad drīkst eksportēt'), PEOPLE.receiver],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('The refusal, without the content of the packet', 'Отказ, без содержимого досье', 'Atteikums, bez paketes satura')],
          ],
        },
      ],
      acts: { home: { text: x('Back to the workspace', 'В кабинет', 'Atpakaļ uz kabinetu'), kind: 'quiet' } },
    }),
    expired: () => ({
      title: x('The download has expired', 'Срок выгрузки истёк', 'Lejupielādes termiņš ir beidzies'),
      crumb,
      lead: x(
        `${air} had 24 hours, until ${openUntil}, and downloaded the packet once. A new download needs a new export.`,
        `У ${air} было 24 часа, до ${openUntil}, и досье скачано один раз. Для нового скачивания нужна новая выгрузка.`,
        `${air} bija 24 stundas, līdz ${openTill}, un pakete lejupielādēta vienreiz. Jaunai lejupielādei vajadzīgs jauns eksports.`,
      ),
      marks: [
        [x('Download', 'Выгрузка', 'Lejupielāde'), ring(x('Expired', 'Истекла', 'Beigusies'), 'over')],
        [x('Copies taken', 'Взято копий', 'Paņemtās kopijas'), ring(x('1, cannot be recalled', '1, отозвать нельзя', '1, atsaukt nevar'), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Downloaded', 'Скачано', 'Lejupielādēts'), { text: downloaded, note: air }],
            [x('That copy', 'Эта копия', 'Šī kopija'), x(`Stays with ${air} and can still be checked offline`, `Остаётся у ${air}, её по-прежнему можно проверить без сети`, `Paliek pie ${air}, un to joprojām var pārbaudīt bez tīkla`)],
            [x('The link now', 'Ссылка сейчас', 'Saite tagad'), x('Says that the download expired, and nothing about the content', 'Сообщает, что срок истёк, и ничего о содержимом', 'Pasaka, ka termiņš beidzies, un neko par saturu')],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('Each access, the download and the expiry, without the content', 'Каждое обращение, скачивание и истечение, без содержимого', 'Katra piekļuve, lejupielāde un termiņa beigas, bez satura')],
          ],
        },
      ],
      acts: { again: { text: x('Preview a new export', 'Подготовить новую выгрузку', 'Sagatavot jaunu eksportu'), kind: 'primary' }, dispute: toDispute },
    }),
    'original-unavailable': () => ({
      title: x('One original is not in the packet', 'Одного оригинала в досье нет', 'Viena oriģināla paketē nav'),
      crumb,
      lead: x(
        `The payment record stays with ${air}. The packet names it and does not call it independently verified.`,
        `Платёжная запись остаётся у ${air}. Досье её называет, но не объявляет независимо проверенной.`,
        `Maksājuma ieraksts paliek pie ${air}. Pakete to nosauc, bet nesauc par neatkarīgi pārbaudītu.`,
      ),
      marks: five({ complete: ring(x('Incomplete: 1 original missing', 'Неполное: нет 1 оригинала', 'Nepilnīgs: trūkst 1 oriģināla'), 'alert') }),
      blocks: [
        {
          kind: 'table',
          caption: x('What the packet holds of each statement', 'Что в досье есть по каждому утверждению', 'Kas paketē ir par katru apgalvojumu'),
          head: [x('Statement', 'Утверждение', 'Apgalvojums'), x('Original', 'Оригинал', 'Oriģināls'), x('Checked by', 'Кем проверено', 'Kas pārbaudīja')],
          rows: [
            { cells: [x('Receipt', 'Квитанция', 'Kvīts'), ring(x('In the packet', 'В досье', 'Paketē'), 'held'), x('Its signature, by anyone', 'Её подпись, кем угодно', 'Tās paraksts, jebkurš')] },
            { cells: [x('Consent', 'Согласие', 'Piekrišana'), ring(x('In the packet', 'В досье', 'Paketē'), 'held'), x('Its signature, by anyone', 'Его подпись, кем угодно', 'Tās paraksts, jebkurš')] },
            { cells: [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), ring(x(`Not available: held by ${air}`, `Недоступен: хранится у ${air}`, `Nav pieejams: glabā ${air}`), 'alert'), x('PactLatch read the amount at 14:13 EET, not the record itself.', 'PactLatch прочитал в 14:13 EET сумму, а не саму запись.', 'PactLatch 14:13 EET nolasīja summu, nevis pašu ierakstu.')] },
          ],
        },
        { kind: 'facts', rows: [[x('To close the gap', 'Чтобы закрыть пропуск', 'Lai novērstu iztrūkumu'), x(`${air} can add the record to its own reply. A correction then links the two.`, `${air} может приложить запись к своему ответу. Тогда исправление свяжет оба документа.`, `${air} var pievienot ierakstu savai atbildei. Tad labojums sasaistīs abus dokumentus.`)], signature] },
      ],
      acts: { verify: x('See the five verdicts', 'Открыть пять вердиктов', 'Atvērt piecus spriedumus'), back: toExport },
    }),
    'unknown-publisher': () => ({
      title: x('You do not know this signer', 'Этот подписант вам неизвестен', 'Šis parakstītājs jums nav zināms'),
      crumb,
      surface: 'gate',
      lead: x(
        `The signature is valid: ${ISSUER} signed, and nothing changed since. Your trust set does not hold its key, so whether to trust the source is still your call.`,
        `Подпись верна: подписал ${ISSUER}, и с тех пор ничего не изменено. В вашем доверенном наборе нет его ключа, поэтому доверять ли источнику — по-прежнему ваше решение.`,
        `Paraksts ir derīgs: parakstīja ${ISSUER}, un kopš tā laika nekas nav mainīts. Jūsu uzticamības kopā nav tā atslēgas, tāpēc uzticēties avotam vai ne joprojām lemjat jūs.`,
      ),
      marks: five({ source: ring(x('Not in your trust set', 'Нет в вашем доверенном наборе', 'Nav jūsu uzticamības kopā'), 'open') }),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Signed by', 'Подписал', 'Parakstīja'), [id(ISSUER), id(IDS.key)]],
            [x('A key inside the packet', 'Ключ внутри досье', 'Atslēga paketē'), x('Is not trusted on its own. Only you choose the trusted keys.', 'Сам по себе доверенным не считается. Доверенные ключи выбираете только вы.', 'Pati par sevi nav uzticama. Uzticamās atslēgas izvēlaties tikai jūs.')],
            [x('To decide', 'Чтобы решить', 'Lai izlemtu'), x('Get the key from the issuer by a channel you already trust, then check again', 'Получите ключ у эмитента по каналу, которому уже доверяете, и проверьте снова', 'Saņemiet atslēgu no emitenta pa kanālu, kam jau uzticaties, un pārbaudiet vēlreiz')],
            [x('This check', 'Эта проверка', 'Šī pārbaude'), x('Ran on this device. The file was not uploaded.', 'Выполнена на этом устройстве. Файл никуда не загружался.', 'Veikta šajā ierīcē. Fails netika augšupielādēts.')],
          ],
        },
      ],
      acts: { 'trust-set': { text: x('Choose trusted keys', 'Выбрать доверенные ключи', 'Izvēlēties atslēgas'), kind: 'primary' }, verify: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz') },
    }),
    correction: () => ({
      title: x('A correction was issued', 'Выпущено исправление', 'Izdots labojums'),
      crumb: PACKET.correction,
      lead: x(
        `Packet ${PACKET.correction} carries your corrected statement and points to ${IDS.packet}. The first packet is not changed, and its signature still holds.`,
        `Досье ${PACKET.correction} содержит ваше исправленное утверждение и ссылается на ${IDS.packet}. Первое досье не изменено, его подпись по-прежнему верна.`,
        `Pakete ${PACKET.correction} satur jūsu izlaboto apgalvojumu un norāda uz ${IDS.packet}. Pirmā pakete nav mainīta, un tās paraksts joprojām ir derīgs.`,
      ),
      marks: five({ complete: ring(x('No original missing', 'Все оригиналы на месте', 'Visi oriģināli ir'), 'held'), fresh: ring(x(`As of ${on(29, 'dec', 2026, '16:40')}`, `На ${on(29, 'dec', 2026, '16:40')}`, `Nolasīts ${on(29, 'dec', 2026, '16:40')}`), 'open') }),
      blocks: [
        {
          kind: 'compare',
          caption: x('The first packet and its correction', 'Первое досье и его исправление', 'Pirmā pakete un tās labojums'),
          cols: [x('First packet', 'Первое досье', 'Pirmā pakete'), x('Correction', 'Исправление', 'Labojums')],
          same: x('The same', 'То же', 'Tas pats'),
          rows: [
            { term: x('Disputed fields', 'Спорные поля', 'Apstrīdētie lauki'), a: mine, b: corrected, changed: true, why: x('You corrected your own statement.', 'Вы исправили собственное утверждение.', 'Jūs izlabojāt savu apgalvojumu.') },
            { term: x('Gaps', 'Пропуски', 'Iztrūkumi'), a: x('1 original missing: the payment record', 'Нет 1 оригинала: платёжной записи', 'Trūkst 1 oriģināla: maksājuma ieraksta'), b: x('No original missing', 'Все оригиналы на месте', 'Visi oriģināli ir'), changed: true, why: x(`Read again at 16:40 EET: ${air} has added the payment record. Its signature is valid, and it says ${charged}.`, `Перечитано в 16:40 EET: ${air} добавил платёжную запись. Её подпись верна, в ней ${charged}.`, `Nolasīts no jauna 16:40 EET: ${air} pievienoja maksājuma ierakstu. Tā paraksts ir derīgs, tajā ir ${charged}.`) },
            { term: x('The other 7 statements', 'Остальные 7 утверждений', 'Pārējie 7 apgalvojumi'), both: x('Read again, the same', 'Прочитаны заново, те же', 'Nolasīti no jauna, tie paši') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Corrects', 'Исправляет', 'Labo'), id(IDS.packet)],
            [x(`Notice to ${air}`, `Уведомление для ${air}`, `Paziņojums ${air}`), [ring(x('Sent', 'Отправлено', 'Nosūtīts'), 'open'), on(29, 'dec', 2026, '16:42')]],
            [x('A holder of the first copy', 'Держатель первой копии', 'Pirmās kopijas turētājs'), x('Learns of the correction only from a fresh check. Offline, later events are not known.', 'Узнаёт об исправлении только при свежей проверке. Без сети более поздние события неизвестны.', 'Par labojumu uzzina tikai svaigā pārbaudē. Bez tīkla vēlāki notikumi nav zināmi.')],
          ],
        },
      ],
      acts: { verify: x('Check a packet offline', 'Проверить досье без сети', 'Pārbaudīt paketi bez tīkla'), back: { text: x('Back to the first packet', 'К первому досье', 'Atpakaļ pie pirmās paketes'), kind: 'quiet' } },
    }),
    'incomplete-observation': () => ({
      title: x('Paid, ticket not known', 'Оплачено, о билете неизвестно', 'Samaksāts, par biļeti nav zināms'),
      crumb: PACKET.ticket,
      lead: x(
        'The signature is valid and shows who signed. It does not show that a ticket was issued: ticketing did not answer, so the result stays unknown.',
        'Подпись верна и показывает, кто подписал. Она не показывает, что билет выпущен: система билетов не ответила, поэтому результат остаётся неизвестным.',
        'Paraksts ir derīgs un rāda, kas parakstīja. Tas nerāda, ka biļete ir izdota: biļešu sistēma neatbildēja, tāpēc rezultāts paliek nezināms.',
      ),
      marks: five({ fresh: ring(x(`As of ${on(28, 'dec', 2026, '17:42')}`, `На ${on(28, 'dec', 2026, '17:42')}`, `Nolasīts ${on(28, 'dec', 2026, '17:42')}`), 'open'), complete: ring(x('Ticket issue missing', 'Нет факта о выпуске билета', 'Trūkst fakta par biļeti'), 'alert'), result: ring(x('Not known', 'Неизвестен', 'Nav zināms'), 'open') }),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('Booking', 'Бронирование', 'Rezervācija'), status: ring(x('Seat held', 'Место удержано', 'Vieta rezervēta'), 'held'), by: x(`${air} reservations`, `Система бронирования ${air}`, `${air} rezervāciju sistēma`), rows: [[x('Read back', 'Перечитано', 'Nolasīts'), on(28, 'dec', 2026, '17:42')]] },
            { title: x('Payment', 'Оплата', 'Maksājums'), status: ring(x('Charge confirmed', 'Списание подтверждено', 'Maksājums apstiprināts'), 'held'), by: x(`${air} payments`, `Платёжная система ${air}`, `${air} maksājumu sistēma`), rows: [[x('Read back', 'Перечитано', 'Nolasīts'), on(28, 'dec', 2026, '17:42')]] },
            { title: x('Ticket issue', 'Выпуск билета', 'Biļetes izdošana'), status: ring(x('Not known: ticketing did not answer', 'Неизвестно: система билетов не ответила', 'Nav zināms: biļešu sistēma neatbildēja'), 'open'), by: x(`${air} ticketing`, `Система выпуска билетов ${air}`, `${air} biļešu sistēma`), note: x('A confirmed payment is not an issued ticket.', 'Подтверждённая оплата — не выпущенный билет.', 'Apstiprināts maksājums nav izdota biļete.') },
          ],
        },
        { kind: 'facts', rows: [[x('Packet', 'Досье', 'Pakete'), { text: PACKET.ticket, code: true, note: x('about another booking', 'о другом бронировании', 'par citu rezervāciju') }], signature, [t.nextStep, x('PactLatch keeps asking ticketing. When it answers, a correction adds the fact.', 'PactLatch продолжает запрашивать систему билетов. Когда она ответит, исправление добавит факт.', 'PactLatch turpina vaicāt biļešu sistēmai. Kad tā atbildēs, labojums pievienos faktu.')]] },
      ],
      acts: { verify: x('Check a packet offline', 'Проверить досье без сети', 'Pārbaudīt paketi bez tīkla'), back: { text: x(`Open ${IDS.packet}`, `Открыть ${IDS.packet}`, `Atvērt ${IDS.packet}`), kind: 'quiet' } },
    }),
    'in-dispute': () => ({
      title: x('One field is disputed', 'Одно поле оспорено', 'Viens lauks ir apstrīdēts'),
      crumb,
      lead: x(
        `You approved ${agreed}, and the record of ${air} says ${charged}. The packet carries both statements and marks the field; it does not say who is right.`,
        `Вы одобрили ${agreed}, а в записи ${air} стоит ${charged}. Досье содержит оба утверждения и помечает поле; кто прав, оно не говорит.`,
        `Jūs apstiprinājāt ${agreed}, bet ${air} ierakstā ir ${charged}. Pakete satur abus apgalvojumus un atzīmē lauku; kam taisnība, tā nesaka.`,
      ),
      marks: five(),
      blocks: [
        {
          kind: 'table',
          caption: x('The amounts in the packet', 'Суммы в досье', 'Summas paketē'),
          head: [x('Field', 'Поле', 'Lauks'), x('Stated by', 'Кто утверждает', 'Kas apgalvo'), x('Value', 'Значение', 'Vērtība'), x('Mark', 'Отметка', 'Atzīme')],
          num: [2],
          rows: [
            { cells: [x('Total you approved', 'Одобренный вами итог', 'Jūsu apstiprinātā summa'), x('You and the receipt', 'Вы и квитанция', 'Jūs un kvīts'), agreed, x('Not disputed', 'Не оспорено', 'Nav apstrīdēts')] },
            { cells: [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), x(`${air} payments`, `Платёжная система ${air}`, `${air} maksājumu sistēma`), charged, ring(x('Disputed', 'Оспорено', 'Apstrīdēts'), 'alert')] },
            { cells: [x('Difference', 'Разница', 'Starpība'), 'PactLatch', money(DELTA, locale), x('Follows from the charge', 'Следует из списания', 'Izriet no maksājuma')] },
          ],
        },
        { kind: 'facts', rows: [[x('Dispute', 'Спор', 'Strīds'), { text: IDS.dispute, code: true, note: x('open, in investigation', 'открыт, идёт разбор', 'atvērts, notiek izmeklēšana') }], [x('The mark', 'Отметка', 'Atzīme'), x('Says a field is contested. It changes none of the five verdicts.', 'Говорит, что поле оспаривается. Ни один из пяти вердиктов она не меняет.', 'Pasaka, ka lauks tiek apstrīdēts. Nevienu no pieciem spriedumiem tā nemaina.')]] },
      ],
      acts: { dispute: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), back: toExport },
    }),
    withdrawn: () => ({
      title: x('Further release is stopped', 'Дальнейшая выдача прекращена', 'Turpmāka izsniegšana ir pārtraukta'),
      crumb,
      lead: x(
        `A new download of ${IDS.packet} is refused from ${on(29, 'dec', 2026, '16:50')}. The copy ${air} took at 16:02 EET stays with ${air}.`,
        `Новое скачивание ${IDS.packet} отклоняется с ${on(29, 'dec', 2026, '16:50')}. Копия, которую ${air} взял в 16:02 EET, остаётся у ${air}.`,
        `Jauna ${IDS.packet} lejupielāde tiek noraidīta kopš ${on(29, 'dec', 2026, '16:50')}. Kopija, ko ${air} paņēma 16:02 EET, paliek pie ${air}.`,
      ),
      marks: [
        [x('New downloads', 'Новые скачивания', 'Jaunas lejupielādes'), ring(x('Refused', 'Отклоняются', 'Tiek noraidītas'), 'over')],
        [x('Copies taken', 'Взято копий', 'Paņemtās kopijas'), ring(x('1, cannot be recalled', '1, отозвать нельзя', '1, atsaukt nevar'), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('The recipient sees', 'Что видит получатель', 'Ko redz saņēmējs'), x('That the sender withdrew the packet, and nothing of its content', 'Что отправитель отозвал досье, и ничего из его содержимого', 'Ka sūtītājs paketi atsauca, un neko no tās satura')],
            [x('The copy already taken', 'Уже взятая копия', 'Jau paņemtā kopija'), x('Still passes an offline check, which cannot learn of the withdrawal', 'По-прежнему проходит проверку без сети, которая не может узнать об отзыве', 'Joprojām iztur pārbaudi bez tīkla, kas par atsaukumu uzzināt nevar')],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('The download, the withdrawal and each refusal, without the content', 'Скачивание, отзыв и каждый отказ, без содержимого', 'Lejupielāde, atsaukums un katrs atteikums, bez satura')],
            [x('To release it again', 'Чтобы выдать снова', 'Lai izsniegtu atkal'), x('A new packet, with a new check of your right', 'Новое досье с новой проверкой вашего права', 'Jauna pakete ar jaunu jūsu tiesību pārbaudi')],
          ],
        },
      ],
      acts: { new: { text: x('Assemble a new packet', 'Собрать новое досье', 'Sagatavot jaunu paketi'), kind: 'primary' }, dispute: toDispute },
    }),
  };
  return states[state]?.();
};

export const d14: Record<string, Entry> = {
  'D14-TRUST': { build: trust, frame: 'console', nav: 'trust', base: 'facts', noun: ['the trust facts', 'факты доверия', 'uzticamības fakti'], part: ['The history at each service', 'история в каждом сервисе', 'vēsture katrā pakalpojumā'], says: { reopen: ['These are the facts as they stand now, each with its own age.', 'Это факты на текущий момент, у каждого своя давность.', 'Šie ir pašreizējie fakti, katram savs vecums.'] } },
  'D14-POLICY': { build: policy, frame: 'console', nav: 'admission', base: 'rules', noun: ['the admission rules', 'правила допуска', 'uzņemšanas noteikumi'], part: ['The author of the version in force', 'автор действующей версии', 'spēkā esošās versijas autors'], says: { reopen: ['Version 3 is in force. Nothing was published from the draft.', 'Действует версия 3. Из черновика ничего не опубликовано.', 'Spēkā ir 3. versija. No melnraksta nekas nav publicēts.'] } },
  'D14-MODERATION': { build: moderation, frame: 'console', nav: 'moderation', base: 'queue', noun: ['the moderation queue', 'очередь модерации', 'moderēšanas rinda'], part: ['The time of the next reply of each case', 'срок следующего ответа по каждому делу', 'katras lietas nākamās atbildes termiņš'] },
  'D14-APPEAL': {
    build: appeal,
    frame: 'console',
    nav: 'trust',
    base: 'in-review',
    // The route carries {id}, which the wire fills with the agent's identifier: an appeal has its own number.
    path: `/appeals/${APPEAL.id}`,
    plain: ['Appeal', 'Апелляция', 'Apelācija'],
    noun: ['the appeal', 'апелляция', 'apelācija'],
    part: ['The list of evidence', 'список доказательств', 'pierādījumu saraksts'],
    says: {
      stale: ['The state of the case may have moved since this was loaded. Refresh before you reply.', 'С момента загрузки состояние дела могло измениться. Обновите страницу, прежде чем отвечать.', 'Kopš ielādes lietas stāvoklis var būt mainījies. Atsvaidziniet, pirms atbildat.'],
      reopen: ['This is where the case stands. Nothing was filed twice.', 'Так сейчас обстоит дело. Ничего не подано дважды.', 'Tāds ir lietas stāvoklis. Nekas nav iesniegts divreiz.'],
    },
  },
  'D14-PACKET': {
    build: packet,
    frame: 'console',
    nav: 'trust',
    base: 'fields',
    path: `/disputes/packets/${IDS.packet}`,
    plain: ['Dispute packet', 'Досье спора', 'Strīda pakete'],
    noun: ['the dispute packet', 'досье спора', 'strīda pakete'],
    part: ['The value read by the observer', 'значение, которое прочитал наблюдатель', 'novērotāja nolasītā vērtība'],
    says: {
      offline: ['This copy was loaded before the connection was lost. Nothing is exported or withdrawn until it returns.', 'Эта копия загружена до потери соединения. Пока оно не вернётся, ничего не выгружается и не отзывается.', 'Šī kopija ielādēta pirms savienojuma zuduma. Kamēr tas neatgriežas, nekas netiek eksportēts un nekas netiek atsaukts.'],
      reopen: ['These are the fields as you left them. Nothing was exported.', 'Это поля, какими вы их оставили. Ничего не выгружено.', 'Šie ir lauki, kādus tos atstājāt. Nekas nav eksportēts.'],
    },
  },
};
