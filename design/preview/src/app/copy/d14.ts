// D14: the origin card and its facts, the admission rules, the moderator's queue, an appeal and the dispute packet (K04).
// Every name, case, record, date and number is fictional. A count stands for a measure in a demonstration and is never a result of PactLatch.
import { AGREED, DELTA, NOW, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { IDS } from '../ids';
import { ORG, PEOPLE } from './common';
import { REPLAY, REVOCATION, SERVICES, STAFF } from './ops';

type Rows = [string, Cell | Cell[]][];
type Marks = [string, Cell][];
const ring = (text: string, tone: Tone): Cell => ({ text, tone });
const id = (text: string): Cell => ({ text, code: true });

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
const APPEAL = { id: 'APL-0457', second: 'APL-0461', incident: 'tsg_5h2k9d', correction: 'tsg_8m4q1x', event: 'evt_7q2m4c' };
const REVIEWER = STAFF.cloud;
const SECOND = STAFF.dutyBackup;
// The moderator's cases. The complaints come from the cloud's confidential queue (ABR numbers of D06).
const CASES = { entry: 'MOD-0412', mass: 'MOD-0409', domain: 'MOD-0406', name: 'MOD-0403', own: 'MOD-0414', abuse: 'ABR-0311', lost: 'ABR-0308', publisher: 'northgate.example' };
// The admission rules of the organization: version 3 is in force, version 4 is the draft of the simulation.
const RULES = { now: 3, draft: 4 };
// The packet of the flight: 199.00 agreed first, 206.00 agreed then, 213.00 on the airline's record.
const CHARGED = NOW.total + DELTA;
const PACKET = { file: `packet-${IDS.packet}.zip`, digest: 'sha256:7d1e44b9', correction: `${IDS.packet}-c1` };
const ISSUER = 'pactlatch.example';
const orgFrame = (user: string = PEOPLE.curator): Frame => ({ org: ORG.name, env: 'test', user });
const cloudFrame: Frame = { platform: 'cloud', user: REVIEWER };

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
    backCard: x('Back to the origin card', 'К карточке происхождения', 'Atpakaļ pie izcelsmes kartītes'),
    demo: { kind: 'text', sim: true, text: x('Demonstration data: every count here is made up and measures nothing.', 'Демонстрационные данные: все числа здесь вымышлены и ничего не измеряют.', 'Demonstrācijas dati: visi skaitļi šeit ir izdomāti un neko nemēra.') } as Block,
    // The five levels of a fact. Unknown carries no ring: nothing is known, so nothing is drawn.
    lv: {
      verified: ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held'),
      declared: ring(x('Declared, not verified', 'Заявлено, не проверено', 'Deklarēts, nav pārbaudīts'), 'open'),
      expired: ring(x('Expired', 'Истекло', 'Beidzies'), 'over'),
      revoked: ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'over'),
      unknown: { text: x('Unknown', 'Неизвестно', 'Nav zināms'), note: x('no source has answered', 'ни один источник не ответил', 'neviens avots nav atbildējis') } as Cell,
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
  const ago = (en: string, ru: string, lv: string) => x(`${en} ago`, `${ru} назад`, `pirms ${lv}`);
  const title = x('Origin of Atlas', 'Происхождение Atlas', 'Atlas izcelsme');
  const stay = money(29900, locale);
  const denied = on(29, 'dec', 2026, '13:20');
  const incidentDay = on(22, 'dec', 2026, '18:04');
  const head: Marks = [
    [t.owner, ring(x('Confirmed', 'Подтверждён', 'Apstiprināts'), 'held')],
    [t.publisher, ring(x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), 'held')],
    [t.version, ring(x('2.1, declared', '2.1, заявлена', '2.1, deklarēta'), 'open')],
    [x('Laptop key', 'Ключ «Ноутбука»', 'Klēpjdatora atslēga'), ring(x('Proven', 'Подтверждён', 'Pierādīta'), 'held')],
    [t.issuer, ring(x('Active', 'Действует', 'Darbojas'), 'held')],
  ];
  // One fact of the card: its level with its own ring, its source, then scope, time with age, term and the stable code of the level.
  const fact = (name: string, status: Cell, by: string, code: string, scope: string, checked: Cell, holds: string) => ({ title: name, status, by, rows: [[t.scope, scope], [t.checked, checked], [t.holds, holds], [t.level, id(code)]] as Rows });
  const challenge = x('A challenge the instance answered', 'Запрос, на который ответил экземпляр', 'Izaicinājums, uz kuru eksemplārs atbildēja');
  const card: Block = {
    kind: 'parts',
    items: [
      fact(t.owner, t.lv.verified, x('PactLatch registry', 'Реестр PactLatch', 'PactLatch reģistrs'), 'verified', x(`The agent Atlas and ${PEOPLE.owner}`, `Агент Atlas и ${PEOPLE.owner}`, `Aģents Atlas un ${PEOPLE.owner}`), { text: on(3, 'nov', 2026), note: ago('56 days', '56 дней', '56 dienām') }, x('While the account is active', 'Пока активна учётная запись', 'Kamēr konts ir aktīvs')),
      fact(t.publisher, t.lv.verified, x(`DNS TXT record of ${agent.publisher}`, `Запись DNS TXT домена ${agent.publisher}`, `Domēna ${agent.publisher} DNS TXT ieraksts`), 'verified', x('The domain, and no version built under it', 'Домен, но не версии, выпущенные под ним', 'Domēns, nevis ar to izlaistās versijas'), { text: on(28, 'dec', 2026, '09:40'), note: ago('1 day', '1 день', '1 dienas') }, x(`Until ${on(27, 'jan', 2027)}, then read again`, `До ${on(27, 'jan', 2027)}, затем читается заново`, `Līdz ${on(27, 'jan', 2027, undefined, true)}, tad nolasa vēlreiz`)),
      fact(x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), t.lv.declared, x(`${PEOPLE.owner}, the owner`, `${PEOPLE.owner}, владелец`, `${PEOPLE.owner}, īpašnieks`), 'self_declared', x('This build only. The publisher has not confirmed it.', 'Только эта сборка. Издатель её не подтвердил.', 'Tikai šis būvējums. Izdevējs to nav apstiprinājis.'), { text: on(14, 'dec', 2026), note: ago('15 days', '15 дней', '15 dienām') }, x('No term: nobody verified it', 'Срока нет: её никто не проверял', 'Termiņa nav: neviens to nav pārbaudījis')),
      fact(x('Key of Laptop', 'Ключ экземпляра «Ноутбук»', 'Eksemplāra «Klēpjdators» atslēga'), t.lv.verified, challenge, 'verified', x('The instance Laptop', 'Экземпляр «Ноутбук»', 'Eksemplārs «Klēpjdators»'), { text: on(29, 'dec', 2026, '13:23'), note: ago('47 min', '47 мин', '47 min') }, x(`Until ${on(28, 'jan', 2027)}`, `До ${on(28, 'jan', 2027)}`, `Līdz ${on(28, 'jan', 2027, undefined, true)}`)),
      fact(x('Key of Server', 'Ключ экземпляра «Сервер»', 'Eksemplāra «Serveris» atslēga'), t.lv.expired, challenge, 'expired', x('The instance Server, which is paused', 'Экземпляр «Сервер», он приостановлен', 'Eksemplārs «Serveris», tas ir apturēts'), { text: on(3, 'nov', 2026), note: ago('56 days', '56 дней', '56 dienām') }, x(`Ended ${on(3, 'dec', 2026)}. A new proof is needed before it resumes.`, `Истекло ${on(3, 'dec', 2026)}. До возобновления нужно новое подтверждение.`, `Beidzās ${on(3, 'dec', 2026)}. Pirms atsākšanas vajadzīgs jauns pierādījums.`)),
      fact(t.issuer, t.lv.verified, x(`Status of ${ISSUER}`, `Статус ${ISSUER}`, `${ISSUER} statuss`), 'verified', x('Every identity this issuer gives', 'Все идентичности, которые выдаёт этот эмитент', 'Visas identitātes, ko izdod šis emitents'), { text: on(29, 'dec', 2026, '14:09'), note: ago('1 min', '1 мин', '1 min') }, x('Fresh for 24 hours', 'Свежесть 24 часа', 'Aktuāls 24 stundas')),
      fact(x('Version 2.0', 'Версия 2.0', 'Versija 2.0'), t.lv.revoked, x(`${agent.publisher}, the publisher`, `${agent.publisher}, издатель`, `${agent.publisher}, izdevējs`), 'revoked', x('That build: a sign-in under it is refused', 'Та сборка: вход под ней отклоняется', 'Tas būvējums: pierakstīšanās ar to tiek noraidīta'), { text: on(28, 'dec', 2026, '09:40'), note: ago('1 day', '1 день', '1 dienas') }, x('For good', 'Навсегда', 'Uz visiem laikiem')),
      fact(x(`History at ${shop.name}`, `История в ${shop.name}`, `Vēsture pakalpojumā ${shop.name}`), t.lv.unknown, x('No source now', 'Источника сейчас нет', 'Avota pašlaik nav'), 'unknown', x(`${shop.link} at the shop`, `${shop.link} в магазине`, `${shop.link} veikalā`), { text: on(28, 'dec', 2026, '09:40'), note: x('the last answer of the shop', 'последний ответ магазина', 'veikala pēdējā atbilde') }, x('Nothing is assumed until the shop answers', 'Пока магазин не ответит, ничего не предполагается', 'Kamēr veikals neatbild, nekas netiek pieņemts')),
    ],
  };
  const history = (incidents: Cell): Block => ({
    kind: 'table',
    caption: x(`What each service observed, ${on(3, 'nov', 2026)} to ${on(29, 'dec', 2026)}`, `Что наблюдал каждый сервис, с ${on(3, 'nov', 2026)} по ${on(29, 'dec', 2026)}`, `Ko novēroja katrs pakalpojums, no ${on(3, 'nov', 2026)} līdz ${on(29, 'dec', 2026, undefined, true)}`),
    head: [t.service, t.nameThere, x('Confirmed actions', 'Подтверждённые действия', 'Apstiprinātās darbības'), x('Incidents', 'Инциденты', 'Incidenti'), x('Disputes resolved', 'Разрешённые споры', 'Atrisinātie strīdi')],
    num: [2, 3, 4],
    rows: [
      { cells: [forum.name, id(forum.link), '14', '0', '0'] },
      { cells: [hotel.name, id(hotel.link), '3', incidents, '0'] },
      { cells: [shop.name, id(shop.link), t.notKnown, t.notKnown, t.notKnown] },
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
        'Eight facts about Atlas, each with its own source, time and level. They are never added up into one score.',
        'Восемь фактов об Atlas, у каждого свой источник, время и уровень. В общий балл они не складываются.',
        'Astoņi fakti par Atlas, katram savs avots, laiks un līmenis. Vienā vērtējumā tie netiek saskaitīti.',
      ),
      marks: head,
      blocks: [card, historyHead, { ...history('1'), part: true }, method, t.demo],
      acts: {
        'open-policy': x('Admission rules', 'Правила допуска', 'Pielaides noteikumi'),
        dispute: x('Dispute a fact', 'Оспорить факт', 'Apstrīdēt faktu'),
        'new-service': x('What a new service counts', 'Что учитывает новый сервис', 'Ko skaita jauns pakalpojums'),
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
      acts: { agents: x('Open your agents', 'Открыть агентов', 'Atvērt aģentus'), back: t.backCard },
    }),
    'reason-visible': () => ({
      title: x('Why the hotel refused', 'Почему отель отказал', 'Kāpēc viesnīca atteica'),
      crumb: agent.name,
      lead: x(
        `${hotel.name} denied a reservation of ${stay} on ${denied}. One fact decided it, and it is named here with the step you may take.`,
        `${hotel.name} отклонил бронирование на ${stay} ${denied}. Решил один факт: он назван здесь вместе с шагом, который вам доступен.`,
        `${hotel.name} noraidīja rezervāciju par ${stay} ${denied}. To izšķīra viens fakts: tas ir nosaukts šeit kopā ar soli, ko drīkstat spert.`,
      ),
      marks: [
        [t.decision, ring(x('Denied', 'Отказано', 'Atteikts'), 'over')],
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
            { cells: [x('Version 2.1 declared, not verified', 'Версия 2.1 заявлена, не проверена', 'Versija 2.1 deklarēta, nav pārbaudīta'), PEOPLE.owner, on(14, 'dec', 2026), x('Alone it asks for extra consent', 'Сам по себе требует дополнительного согласия', 'Viens pats prasa papildu piekrišanu')] },
            { cells: [{ text: x('1 incident: three requests for one stay', '1 инцидент: три запроса на одно проживание', '1 incidents: trīs pieprasījumi par vienu uzturēšanos'), note: APPEAL.incident }, hotel.name, incidentDay, ring(x('Decided: deny', 'Решил: отказ', 'Izšķīra: atteikt'), 'alert')] },
            { cells: [x('3 confirmed stays', '3 подтверждённых проживания', '3 apstiprinātas uzturēšanās'), hotel.name, on(20, 'dec', 2026), x('Read last. A good history widens nothing.', 'Читается последним. Хорошая история ничего не расширяет.', 'Lasa pēdējo. Laba vēsture neko nepaplašina.')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('You may', 'Вам доступно', 'Jūs drīkstat'), x('Dispute the incident. If it is corrected, the window is counted again and a new request is decided on the new facts.', 'Оспорить инцидент. Если его исправят, окно пересчитают, а новый запрос решат по новым фактам.', 'Apstrīdēt incidentu. Ja to izlabos, logu pārrēķinās, un jaunu pieprasījumu izlems pēc jaunajiem faktiem.')],
            [x('Nothing was charged', 'Ничего не списано', 'Nekas nav iekasēts'), x('A denied request runs nothing at the hotel', 'Отклонённый запрос ничего не запускает в отеле', 'Noraidīts pieprasījums viesnīcā neko neizpilda')],
          ],
        },
      ],
      acts: { dispute: { text: x('Dispute the incident', 'Оспорить инцидент', 'Apstrīdēt incidentu'), kind: 'primary' }, versions: x('Versions of Atlas', 'Версии Atlas', 'Atlas versijas'), back: t.backCard },
    }),
    'deny-wins': () => ({
      title: x('Revoked: history changes nothing', 'Отозван: история ничего не меняет', 'Atsaukts: vēsture neko nemaina'),
      crumb: agent.name,
      lead: x(
        `Atlas was revoked on ${on(29, 'dec', 2026, '12:00')}. A revocation is read before any history, so ${forum.name} denies every new request.`,
        `Atlas отозван ${on(29, 'dec', 2026, '12:00')}. Отзыв читается раньше любой истории, поэтому ${forum.name} отклоняет каждый новый запрос.`,
        `Atlas atsaukts ${on(29, 'dec', 2026, '12:00')}. Atsaukumu nolasa pirms jebkuras vēstures, tāpēc ${forum.name} noraida katru jaunu pieprasījumu.`,
      ),
      marks: [
        [x('Authority', 'Полномочие', 'Pilnvara'), ring(x('Revoked', 'Отозвано', 'Atsaukta'), 'over')],
        [x('History at the forum', 'История на форуме', 'Vēsture forumā'), ring(x('14 confirmed, 0 incidents', '14 подтверждено, 0 инцидентов', '14 apstiprinātas, 0 incidentu'), 'held')],
        [t.decision, ring(x('Denied', 'Отказано', 'Atteikts'), 'over')],
      ],
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('Explicit denials and revocation', 'Явные запреты и отзыв', 'Tiešie aizliegumi un atsaukums'), status: ring(x('Denied here', 'Отказ на этом шаге', 'Atteikts šajā solī'), 'over'), by: PEOPLE.owner, rows: [[x('Revision', 'Ревизия', 'Revīzija'), String(REVOCATION.revision)], [x('Verified at the forum', 'Проверено на форуме', 'Pārbaudīts forumā'), on(29, 'dec', 2026, '12:01')]] },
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
      acts: { revocation: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukumu'), back: t.backCard },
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
        history({ text: '0', note: x('1 before the correction', '1 до исправления', '1 pirms labojuma') }),
        {
          kind: 'facts',
          rows: [
            [x('Counted again', 'Пересчитано', 'Pārrēķināts'), on(30, 'dec', 2026, '10:15')],
            [x('Earlier decisions', 'Прежние решения', 'Agrākie lēmumi'), x(`The denial of ${denied} stays as it was decided, with the facts it had`, `Отказ от ${denied} остаётся таким, каким был принят, с фактами на тот момент`, `${denied} atteikums paliek tāds, kāds pieņemts, ar tā brīža faktiem`)],
          ],
        },
        t.demo,
      ],
      acts: { history: x('History of the recalculation', 'История пересчёта', 'Pārrēķina vēsture'), back: t.backCard },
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
                [t.publisher, [t.lv.verified, { text: x('DNS record', 'Запись DNS', 'DNS ieraksts'), note: x('1 day ago', '1 день назад', 'pirms 1 dienas') }]],
                [x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), [t.lv.declared, { text: PEOPLE.owner, note: x('15 days ago', '15 дней назад', 'pirms 15 dienām') }]],
                [x('Its own history', 'Собственная история', 'Paša vēsture'), ring(x('Not enough data', 'Данных недостаточно', 'Datu nepietiek'), 'open')],
              ],
            },
            {
              title: x('Not counted there', 'Там не учитывается', 'Tur netiek skaitīts'),
              rows: [
                [forum.name, { text: x('14 actions, private to the forum', '14 действий, закрыты для других', '14 darbības, pieejamas tikai forumam'), withheld: true }],
                [hotel.name, { text: x('3 stays and 1 incident, private to the hotel', '3 проживания и 1 инцидент, закрыты для других', '3 uzturēšanās un 1 incidents, pieejami tikai viesnīcai'), withheld: true }],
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
            [x('You see all of it', 'Вы видите всё', 'Jūs redzat visu'), x('Because the three connections are yours. No service sees another.', 'Потому что все три подключения ваши. Сервисы друг друга не видят.', 'Jo visi trīs savienojumi ir jūsu. Pakalpojumi cits citu neredz.')],
          ],
        },
        t.demo,
      ],
      acts: { connections: x('Open connections', 'Открыть подключения', 'Atvērt savienojumus'), back: t.backCard },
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
      acts: { open: x('Open the verifier’s issuers', 'Открыть эмитентов проверяющего', 'Atvērt pārbaudītāja emitentus'), back: t.backCard },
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

const policy: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const on = t.on;
  const frame = orgFrame();
  const title = x('Admission rules', 'Правила допуска', 'Pielaides noteikumi');
  const v = (n: number) => x(`Version ${n}`, `Версия ${n}`, `${n}. versija`);
  // An outcome with its stable code. A table cell holds one value, so the code is its note.
  const code = (cell: Cell, c: string): Cell => (typeof cell === 'string' ? { text: cell, note: c } : { ...cell, note: c });
  const backRules = x('Back to the rules', 'К правилам', 'Atpakaļ pie noteikumiem');
  const unchanged = x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās');
  const stores = SERVICES.stores.name;
  const asked = on(29, 'dec', 2026, '13:52');
  const request: Rows = [
    [x('Agent', 'Агент', 'Aģents'), ['Ledger', x(`service agent of ${ORG.name}`, `служебный агент ${ORG.name}`, `${ORG.name} dienesta aģents`)]],
    [x('Asks to', 'Просит', 'Lūdz'), x(`Issue one laptop at ${stores}`, `Выдать один ноутбук в ${stores}`, `Izsniegt vienu klēpjdatoru pakalpojumā ${stores}`)],
    [x('Rule', 'Правило', 'Noteikums'), x('Rule 5: the first sensitive action here', 'Правило 5: первое чувствительное действие здесь', '5. noteikums: pirmā sensitīvā darbība šeit')],
  ];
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
            { cells: ['1', x('The authority is revoked or the agent is paused', 'Полномочие отозвано или агент приостановлен', 'Pilnvara ir atsaukta vai aģents ir apturēts'), x('Status of the grant', 'Статус поручения', 'Pilnvarojuma statuss'), code(t.out.deny, 'deny')] },
            { cells: ['2', x('The issuer is not trusted, suspended, or stale past 24 hours', 'Эмитент не доверенный, приостановлен или устарел более чем на 24 часа', 'Emitents nav uzticams, ir apturēts vai novecojis vairāk par 24 stundām'), x('List of issuers', 'Список эмитентов', 'Emitentu saraksts'), code(t.out.deny, 'deny')] },
            { cells: ['3', x('A required proof is missing', 'Нет обязательного доказательства', 'Trūkst obligāta pierādījuma'), x('Owner, key of the instance', 'Владелец, ключ экземпляра', 'Īpašnieks, eksemplāra atslēga'), code(t.out.deny, 'deny')] },
            { cells: ['4', x('The publisher’s domain is not confirmed and the action writes', 'Домен издателя не подтверждён, а действие пишет', 'Izdevēja domēns nav apstiprināts, un darbība raksta'), x('Publisher', 'Издатель', 'Izdevējs'), code(t.out.consent, 'step_up')] },
            { cells: ['5', x('The first sensitive action of this agent here', 'Первое чувствительное действие этого агента здесь', 'Šī aģenta pirmā sensitīvā darbība šeit'), x('Local history', 'Местная история', 'Vietējā vēsture'), code(t.out.review, 'manual_review')] },
            { cells: ['6', x('The request is inside the limits of its grant', 'Запрос укладывается в пределы поручения', 'Pieprasījums iekļaujas pilnvarojuma robežās'), x('Grant', 'Поручение', 'Pilnvarojums'), code(t.out.allow, 'allow')] },
            { cells: ['7', x('Reading inside the granted scope', 'Чтение в выданной области', 'Lasīšana piešķirtajā tvērumā'), x('Grant', 'Поручение', 'Pilnvarojums'), code(t.out.allow, 'allow')] },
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
        `${REPLAY.total} synthetic requests were decided under both versions. ${REPLAY.toConsent + REPLAY.toReview} that were allowed would now need a person.`,
        `${REPLAY.total} синтетических запросов решены по обеим версиям. ${REPLAY.toConsent + REPLAY.toReview} из разрешённых теперь потребовали бы человека.`,
        `${REPLAY.total} sintētiski pieprasījumi izlemti pēc abām versijām. ${REPLAY.toConsent + REPLAY.toReview} no atļautajiem tagad prasītu cilvēku.`,
      ),
      top: [{ kind: 'notice', title: unchanged, text: x(`A simulation grants nothing and writes to no service. ${v(RULES.now)} is still in force.`, `Симуляция ничего не выдаёт и ничего не пишет ни в один сервис. ${v(RULES.now)} по-прежнему действует.`, `Simulācija neko nepiešķir un neraksta nevienā pakalpojumā. ${v(RULES.now)} joprojām ir spēkā.`) }],
      blocks: [
        {
          kind: 'table',
          caption: x(`The four outcomes for ${REPLAY.total} requests`, `Четыре исхода для ${REPLAY.total} запросов`, `Četri iznākumi ${REPLAY.total} pieprasījumiem`),
          head: [x('Outcome', 'Исход', 'Iznākums'), v(RULES.now), v(RULES.draft), x('What moved', 'Что изменилось', 'Kas mainījās')],
          num: [1, 2],
          rows: [
            { cells: [code(t.out.allow, 'allow'), String(REPLAY.stayAllowed + REPLAY.toConsent + REPLAY.toReview), String(REPLAY.stayAllowed), x(`${REPLAY.stayAllowed} stay allowed`, `${REPLAY.stayAllowed} остаются разрешёнными`, `${REPLAY.stayAllowed} paliek atļauti`)] },
            { cells: [code(t.out.consent, 'step_up'), '0', String(REPLAY.toConsent), x(`${REPLAY.toConsent} came from allowed: the version is not verified`, `${REPLAY.toConsent} перешли из разрешённых: версия не проверена`, `${REPLAY.toConsent} nāca no atļautajiem: versija nav pārbaudīta`)] },
            { cells: [code(t.out.review, 'manual_review'), '0', String(REPLAY.toReview), x(`${REPLAY.toReview} came from allowed: an open incident`, `${REPLAY.toReview} перешли из разрешённых: открытый инцидент`, `${REPLAY.toReview} nāca no atļautajiem: atvērts incidents`)] },
            { cells: [code(t.out.deny, 'deny'), String(REPLAY.stayDenied), String(REPLAY.stayDenied), x(`${REPLAY.stayDenied} stay denied`, `${REPLAY.stayDenied} остаются запрещёнными`, `${REPLAY.stayDenied} paliek aizliegti`)] },
            { cells: [x('Not enough facts', 'Недостаточно фактов', 'Nepietiek faktu'), String(REPLAY.noFacts), String(REPLAY.noFacts), x('No decision under either version', 'Нет решения ни по одной версии', 'Nav lēmuma ne pēc vienas versijas')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Coverage', 'Охват', 'Pārklājums'), x(`${REPLAY.covered} of ${REPLAY.total}: both decisions are known`, `${REPLAY.covered} из ${REPLAY.total}: известны оба решения`, `${REPLAY.covered} no ${REPLAY.total}: zināmi abi lēmumi`)],
            [x('Missing in the other 10', 'Чего нет в остальных 10', 'Kā trūkst pārējos 10'), x('The version of the agent', 'Версии агента', 'Aģenta versijas')],
            [x('Sample', 'Выборка', 'Izlase'), x('Synthetic, no real request and no personal data', 'Синтетическая, без реальных запросов и личных данных', 'Sintētiska, bez īstiem pieprasījumiem un personas datiem')],
            [x('To put version 4 in force', 'Чтобы ввести версию 4', 'Lai ieviestu 4. versiju'), x('A separate approval by a second person', 'Отдельное согласование вторым человеком', 'Atsevišķa otra cilvēka saskaņošana')],
          ],
        },
        t.demo,
      ],
      acts: { 'open-report': { text: x('Open the full report', 'Открыть полный отчёт', 'Atvērt pilno pārskatu'), kind: 'primary' }, compare: x('Rules that differ', 'Различающиеся правила', 'Atšķirīgie noteikumi'), back: backRules },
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
        { kind: 'facts', rows: request },
        {
          kind: 'table',
          caption: x('Who may decide this request', 'Кто может решить этот запрос', 'Kas drīkst izlemt šo pieprasījumu'),
          head: [x('Person', 'Человек', 'Cilvēks'), x('Role', 'Роль', 'Loma'), x('May decide', 'Может решить', 'Drīkst lemt')],
          rows: [
            { cells: [{ text: PEOPLE.curator, note: x('you', 'вы', 'jūs') }, x('Administrator', 'Администратор', 'Administratore'), ring(x('Yes', 'Да', 'Jā'), 'held')] },
            { cells: [PEOPLE.admin, x('Owner, administrator', 'Владелец, администратор', 'Īpašnieks, administrators'), ring(x('Yes', 'Да', 'Jā'), 'held')] },
            { cells: [STAFF.operator, x('Answers for Ledger', 'Отвечает за Ledger', 'Atbild par Ledger'), ring(x('No: it is her own agent', 'Нет: это её собственный агент', 'Nē: tas ir viņas pašas aģents'), 'over')] },
            { cells: ['Ledger', x('The agent that asked', 'Агент, подавший запрос', 'Aģents, kas lūdza'), ring(x('No', 'Нет', 'Nē'), 'over')] },
          ],
        },
      ],
      acts: {
        admit: { text: x('Admit this request once', 'Допустить этот запрос один раз', 'Pielaist šo pieprasījumu vienreiz'), kind: 'primary', says: x('Ledger may issue this one laptop. The next sensitive action is decided by the rules again.', 'Ledger сможет выдать этот один ноутбук. Следующее чувствительное действие снова решают правила.', 'Ledger drīkstēs izsniegt šo vienu klēpjdatoru. Nākamo sensitīvo darbību atkal izlemj noteikumi.') },
        refuse: { text: x('Refuse the request', 'Отклонить запрос', 'Noraidīt pieprasījumu'), says: x('Nothing is issued. Ledger gets the reason and keeps its other rights.', 'Ничего не выдаётся. Ledger получает причину и сохраняет остальные права.', 'Nekas netiek izsniegts. Ledger saņem iemeslu un saglabā pārējās tiesības.') },
        back: { text: x('Decide later', 'Решить позже', 'Izlemt vēlāk'), says: x('The request keeps waiting until its term.', 'Запрос продолжает ждать до своего срока.', 'Pieprasījums turpina gaidīt līdz termiņam.') },
      },
    }),
    'manual-admitted': () => ({
      title: x('Admitted once', 'Допущено один раз', 'Pielaists vienreiz'),
      frame,
      lead: x(
        `You admitted this one request of Ledger on ${on(29, 'dec', 2026, '14:10')}. The rule stays as it is, and so does every other right.`,
        `Вы допустили этот один запрос Ledger ${on(29, 'dec', 2026, '14:10')}. Правило осталось прежним, как и все остальные права.`,
        `Jūs pielaidāt šo vienu Ledger pieprasījumu ${on(29, 'dec', 2026, '14:10')}. Noteikums paliek, kāds bija, un tāpat visas pārējās tiesības.`,
      ),
      marks: [
        [t.decision, ring(x('Admitted once', 'Допущено один раз', 'Pielaists vienreiz'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), PEOPLE.curator],
      ],
      blocks: [
        { kind: 'facts', rows: [...request, [x('The action itself', 'Само действие', 'Pati darbība'), x(`Not run yet. ${stores} runs it and reports its own result.`, `Ещё не выполнено. Его выполняет ${stores} и сам сообщает результат.`, `Vēl nav izpildīta. To izpilda ${stores} un pats ziņo rezultātu.`)], [x('Recorded', 'Записано', 'Ierakstīts'), x('In the audit log, with your name and the rule', 'В журнале аудита, с вашим именем и правилом', 'Audita žurnālā, ar jūsu vārdu un noteikumu')]] },
      ],
      acts: { back: backRules },
    }),
    'manual-refused': () => ({
      title: x('The request was refused', 'Запрос отклонён', 'Pieprasījums ir noraidīts'),
      frame,
      lead: x(
        `You refused this request of Ledger on ${on(29, 'dec', 2026, '14:10')}. Nothing was issued at ${stores}.`,
        `Вы отклонили этот запрос Ledger ${on(29, 'dec', 2026, '14:10')}. В ${stores} ничего не выдано.`,
        `Jūs noraidījāt šo Ledger pieprasījumu ${on(29, 'dec', 2026, '14:10')}. Pakalpojumā ${stores} nekas nav izsniegts.`,
      ),
      marks: [
        [t.decision, ring(x('Refused', 'Отклонено', 'Noraidīts'), 'over')],
        [x('Decided by', 'Решила', 'Izlēma'), PEOPLE.curator],
      ],
      blocks: [
        { kind: 'facts', rows: [...request, [x('Ledger was told', 'Ledger сообщено', 'Ledger paziņots'), [x('A person refused the request', 'Запрос отклонил человек', 'Pieprasījumu noraidīja cilvēks'), id('manual_review_refused')]], [x('Its other rights', 'Остальные его права', 'Tā pārējās tiesības'), x('As before', 'Как раньше', 'Kā iepriekš')], [x('A new request', 'Новый запрос', 'Jauns pieprasījums'), x('Is read by the rules from the start', 'Правила читают с начала', 'Noteikumi lasa no sākuma')]] },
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
            'Pielaides noteikumi nosaka, kurus aģentus jūsu pakalpojumi pielaiž, ar četriem iznākumiem: atļaut, papildu piekrišana, manuāla pārbaude un aizliegt. Kamēr pirmā versija nav publicēta, spēkā ir noklusējums: nepiešķirtas tiesības ir aizliegtas.',
          ),
        },
      ],
      acts: { services: x('Open agent admission', 'Открыть приём агентов', 'Atvērt aģentu uzņemšanu') },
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
  const backQueue = x('Back to the queue', 'К очереди', 'Atpakaļ pie rindas');
  const decidedAt = on(29, 'dec', 2026, '14:10');
  const claim: Rows = [
    [t.case, [id(CASES.domain), x(`from the confidential report ${CASES.lost}`, `по конфиденциальной жалобе ${CASES.lost}`, `no konfidenciālās sūdzības ${CASES.lost}`)]],
    [x('Claimed', 'Что заявлено', 'Kas tiek apgalvots'), x(`The publisher ${CASES.publisher} no longer controls its domain`, `Издатель ${CASES.publisher} больше не управляет своим доменом`, `Izdevējs ${CASES.publisher} vairs nepārvalda savu domēnu`)],
  ];
  const states: Record<string, () => AppSpec> = {
    queue: () => ({
      title,
      frame,
      lead: x(
        'Six cases wait: registrations, directory entries, complaints and appeals. Each gets a first reply in one working day and a decision, or the reason of a delay, in five.',
        'Ждут шесть дел: регистрации, записи каталога, жалобы и апелляции. По каждому первый ответ даётся за один рабочий день, а решение или причина задержки — за пять.',
        'Gaida sešas lietas: reģistrācijas, kataloga ieraksti, sūdzības un apelācijas. Katrai pirmā atbilde tiek dota vienā darba dienā, bet lēmums vai kavēšanās iemesls — piecās.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('6 open cases, the nearest reply first', '6 открытых дел, сначала с ближайшим ответом', '6 atvērtas lietas, vispirms ar tuvāko atbildi'),
          head: [t.case, x('Category', 'Категория', 'Kategorija'), x('Opened', 'Открыто', 'Atvērta'), x('Next reply due', 'Следующий ответ до', 'Nākamā atbilde līdz'), x('Decision due', 'Решение до', 'Lēmums līdz')],
          rows: [
            { cells: [{ text: CASES.domain, href: w.to('open') }, { text: x('Complaint', 'Жалоба', 'Sūdzība'), note: x('a lost domain', 'утрата домена', 'zaudēts domēns') }, { text: on(28, 'dec', 2026, '09:30'), note: x('1 day', '1 день', '1 diena') }, { text: on(29, 'dec', 2026, '17:00'), tone: 'alert', part: true }, on(5, 'jan', 2027)] },
            { cells: [{ text: CASES.mass, href: w.to('duplicates') }, { text: x('Registrations', 'Регистрации', 'Reģistrācijas'), note: x('240 in an hour, one publisher', '240 за час, один издатель', '240 stundā, viens izdevējs') }, { text: on(29, 'dec', 2026, '11:10'), note: x('3 h', '3 ч', '3 h') }, { text: on(30, 'dec', 2026, '11:10'), part: true }, on(6, 'jan', 2027)] },
            { cells: [{ text: CASES.own, href: w.to('own') }, { text: x('Appeal', 'Апелляция', 'Apelācija'), note: x('against a restriction', 'на ограничение', 'par ierobežojumu') }, { text: on(29, 'dec', 2026, '14:20'), note: x('new', 'новое', 'jauna') }, { text: on(30, 'dec', 2026, '14:20'), part: true }, on(6, 'jan', 2027)] },
            { cells: [{ text: APPEAL.id, href: w.to('appeal') }, { text: x('Appeal', 'Апелляция', 'Apelācija'), note: x('a fact about an agent', 'факт об агенте', 'fakts par aģentu') }, { text: on(29, 'dec', 2026, '13:40'), note: x('30 min', '30 мин', '30 min') }, { text: on(30, 'dec', 2026, '13:40'), part: true }, on(6, 'jan', 2027)] },
            { cells: [CASES.entry, { text: x('Directory entry', 'Запись каталога', 'Kataloga ieraksts'), note: x('a card asks to be listed', 'карточка просит публикации', 'kartīte lūdz publicēšanu') }, { text: on(29, 'dec', 2026, '11:05'), note: x('3 h', '3 ч', '3 h') }, { text: on(30, 'dec', 2026, '11:05'), part: true }, on(6, 'jan', 2027)] },
            { cells: [CASES.name, { text: x('Complaint', 'Жалоба', 'Sūdzība'), note: x('a publisher’s name taken', 'присвоено имя издателя', 'piesavināts izdevēja vārds') }, { text: on(29, 'dec', 2026, '10:15'), note: x('4 h', '4 ч', '4 h') }, { text: on(30, 'dec', 2026, '10:15'), part: true }, on(6, 'jan', 2027)] },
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
      acts: { abuse: x('Confidential reports', 'Конфиденциальные жалобы', 'Konfidenciālās sūdzības') },
    }),
    case: () => ({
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
        {
          kind: 'form',
          action: w.to('decide'),
          submit: x('Record the decision', 'Записать решение', 'Ierakstīt lēmumu'),
          cancel: { text: backQueue, href: w.to('back'), kind: 'quiet' },
          fields: [
            { name: 'decision', label: t.decision, value: 'accept', choices: [['accept', x('Accept the complaint', 'Принять жалобу', 'Pieņemt sūdzību'), x('The mark stops; the publisher may prove the domain again.', 'Отметка снимается; издатель может подтвердить домен заново.', 'Atzīme tiek noņemta; izdevējs var domēnu pierādīt no jauna.')], ['reject', x('Reject the complaint', 'Отклонить жалобу', 'Noraidīt sūdzību'), x('Nothing changes for the publisher.', 'Для издателя ничего не меняется.', 'Izdevējam nekas nemainās.')]] },
            { name: 'reason', label: t.reason, area: true, required: true, value: x('The DNS record that proved the domain has been absent since 29 Dec 2026, 09:30 EET.', 'Запись DNS, подтверждавшая домен, отсутствует с 29 декабря 2026, 09:30 EET.', 'DNS ieraksts, kas pierādīja domēnu, nav atrodams kopš 2026. gada 29. decembra, 09:30 EET.'), hint: x('Both sides read this reason. Do not name the complainant.', 'Эту причину читают обе стороны. Не называйте жалобщика.', 'Šo iemeslu lasa abas puses. Nenosauciet sūdzētāju.') },
          ],
        },
      ],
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
        [x('Reply due', 'Ответ до', 'Atbilde līdz'), on(30, 'dec', 2026, '14:20')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Disputed decision', 'Оспоренное решение', 'Apstrīdētais lēmums'), [x('Registrations of one organization were limited', 'Регистрации одной организации ограничены', 'Vienas organizācijas reģistrācijas ierobežotas'), id(CASES.abuse)]],
            [x('Decided by', 'Кто решил', 'Kas izlēma'), [REVIEWER, x('you', 'вы', 'jūs')]],
            [x('Handed on', 'Передано', 'Nodots'), [on(29, 'dec', 2026, '14:20'), x('by the system, without a choice of yours', 'системой, без вашего выбора', 'sistēma, bez jūsu izvēles')]],
            [x('You may', 'Вам доступно', 'Jūs drīkstat'), x('Read the case and add a note of fact', 'Читать дело и добавить заметку о фактах', 'Lasīt lietu un pievienot piezīmi par faktiem')],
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
      acts: { abuse: x('Open the report', 'Открыть жалобу', 'Atvērt sūdzību'), back: backQueue },
    }),
    decided: () => ({
      title: x('The decision is recorded', 'Решение записано', 'Lēmums ir ierakstīts'),
      crumb: CASES.domain,
      frame,
      lead: x(
        `The complaint was accepted: ${CASES.publisher} no longer carries the mark “Domain confirmed”. Each side was told in its own words, and nobody was told who complained.`,
        `Жалоба принята: у ${CASES.publisher} больше нет отметки «Домен подтверждён». Каждой стороне сообщили своими словами, и никому не сообщили, кто жаловался.`,
        `Sūdzība pieņemta: ${CASES.publisher} vairs nav atzīmes «Domēns apstiprināts». Katrai pusei paziņots tās vārdiem, un nevienam nav paziņots, kas sūdzējās.`,
      ),
      marks: [
        [t.decision, ring(x('Complaint accepted', 'Жалоба принята', 'Sūdzība pieņemta'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), REVIEWER],
        [x('Decided', 'Решено', 'Izlemts'), decidedAt],
      ],
      blocks: [
        { kind: 'facts', rows: [...claim, [t.reason, x(`The DNS record that proved the domain has been absent since ${on(29, 'dec', 2026, '09:30')}.`, `Запись DNS, подтверждавшая домен, отсутствует с ${on(29, 'dec', 2026, '09:30')}.`, `DNS ieraksts, kas pierādīja domēnu, nav atrodams kopš ${on(29, 'dec', 2026, '09:30')}.`)]] },
        {
          kind: 'table',
          caption: x('Who was told, and what', 'Кому и что сообщено', 'Kam un kas paziņots'),
          head: [x('Party', 'Сторона', 'Puse'), x('Told', 'Что сообщено', 'Kas paziņots'), x('Not told', 'Что не сообщено', 'Kas nav paziņots')],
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
      acts: { abuse: x('Confidential reports', 'Конфиденциальные жалобы', 'Konfidenciālās sūdzības') },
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
  const filed = on(29, 'dec', 2026, '13:40');
  const firstDue = on(30, 'dec', 2026, '13:40');
  const decisionDue = on(6, 'jan', 2027, '13:40');
  const decided = on(30, 'dec', 2026, '10:15');
  const denied = on(29, 'dec', 2026, '13:20');
  const incident = x(`The incident of ${on(22, 'dec', 2026)} at ${hotel.name}`, `Инцидент от ${on(22, 'dec', 2026)} в ${hotel.name}`, `${on(22, 'dec', 2026)} incidents pakalpojumā ${hotel.name}`);
  const path = (n: number): Block => ({ kind: 'steps', label: x('Steps of an appeal', 'Шаги апелляции', 'Apelācijas soļi'), items: [x('Filed', 'Подана', 'Iesniegta'), x('In review', 'На рассмотрении', 'Tiek izskatīta'), x('Decided', 'Решена', 'Izlemta'), x('Counted again', 'Пересчёт', 'Pārrēķināts')], at: n });
  const toCard = x('Open the origin card', 'Открыть карточку происхождения', 'Atvērt izcelsmes kartīti');
  const evidence = (extra: boolean): Block => ({
    kind: 'table',
    caption: extra ? x('Evidence, 3 files', 'Доказательства, 3 файла', 'Pierādījumi, 3 faili') : x('Evidence, 2 files', 'Доказательства, 2 файла', 'Pierādījumi, 2 faili'),
    head: [x('File', 'Файл', 'Fails'), x('What it shows', 'Что показывает', 'Ko rāda'), x('Added', 'Добавлен', 'Pievienots')],
    rows: [
      { cells: [id('atlas-requests-2026-12-22.json'), x('One request with one key, sent once', 'Один запрос с одним ключом, отправлен один раз', 'Viens pieprasījums ar vienu atslēgu, nosūtīts vienreiz'), filed] },
      { cells: [id('hotel-status-notice.txt'), x('The hotel’s own notice of slow booking that evening', 'Сообщение самого отеля о медленном бронировании в тот вечер', 'Pašas viesnīcas paziņojums par lēnu rezervēšanu tajā vakarā'), filed] },
      ...(extra ? [{ cells: [id('atlas-requests-1800-1810.json'), x('The ten minutes the reviewer asked for', 'Десять минут, которые запросил рассматривающий', 'Desmit minūtes, ko lūdza izskatītājs'), on(30, 'dec', 2026, '09:20')] as Cell[] }] : []),
    ],
  });
  const disputed: Rows = [
    [x('Disputed fact', 'Оспоренный факт', 'Apstrīdētais fakts'), [incident, id(APPEAL.incident)]],
    [x('It says', 'Что в нём сказано', 'Kas tajā teikts'), x(`${hotel.link} sent three requests for one stay`, `${hotel.link} отправил три запроса на одно проживание`, `${hotel.link} nosūtīja trīs pieprasījumus par vienu uzturēšanos`)],
    [x('What it decided', 'Что он определил', 'Ko tas noteica'), x(`The denial of ${denied}`, `Отказ от ${denied}`, `${denied} atteikumu`)],
  ];
  const states: Record<string, () => AppSpec> = {
    compose: () => ({
      title: x('Dispute a fact', 'Оспорить факт', 'Apstrīdēt faktu'),
      lead: x(
        'You dispute one fact, not the whole card. Say why it is wrong and attach what shows it.',
        'Вы оспариваете один факт, а не всю карточку. Напишите, почему он неверен, и приложите подтверждение.',
        'Jūs apstrīdat vienu faktu, nevis visu kartīti. Uzrakstiet, kāpēc tas ir nepareizs, un pievienojiet apliecinājumu.',
      ),
      blocks: [
        { kind: 'facts', rows: disputed },
        {
          kind: 'form',
          action: w.to('submit'),
          submit: x('File the appeal', 'Подать апелляцию', 'Iesniegt apelāciju'),
          cancel: { text: x('Leave the fact as it is', 'Оставить факт как есть', 'Atstāt faktu, kā ir'), href: w.to('back'), kind: 'quiet' },
          note: x(
            `Someone other than you reviews it. ${hotel.name} is asked about its own record of ${hotel.link} and is not told who appealed.`,
            `Рассматривает не вы, а другой человек. ${hotel.name} спрашивают о его собственной записи про ${hotel.link} и не сообщают, кто подал апелляцию.`,
            `Izskata cits cilvēks, nevis jūs. ${hotel.name} jautā par tās ierakstu par ${hotel.link} un nepaziņo, kas iesniedza apelāciju.`,
          ),
          fields: [
            { name: 'why', label: x('Why the fact is wrong', 'Почему факт неверен', 'Kāpēc fakts ir nepareizs'), area: true, required: true, value: x('Atlas sent one request. The hotel’s booking system answered late and counted its own retries as three requests.', 'Atlas отправил один запрос. Система бронирования отеля ответила с опозданием и засчитала собственные повторы как три запроса.', 'Atlas nosūtīja vienu pieprasījumu. Viesnīcas rezervāciju sistēma atbildēja ar kavēšanos un savus atkārtojumus ieskaitīja kā trīs pieprasījumus.') },
            { name: 'asked', label: x('What you ask for', 'О чём вы просите', 'Ko jūs lūdzat'), value: 'cause', choices: [['cause', x('Correct the cause', 'Исправить причину', 'Izlabot cēloni'), x('The record stays, and says whose fault it was.', 'Запись остаётся и говорит, чья это была ошибка.', 'Ieraksts paliek un pasaka, kura kļūda tā bija.')], ['remove', x('Stop counting it against Atlas', 'Не засчитывать его Atlas', 'Neieskaitīt to Atlas'), x('The record stays in the history and leaves the window.', 'Запись остаётся в истории и уходит из окна.', 'Ieraksts paliek vēsturē un izzūd no loga.')]] },
            { name: 'evidence', label: x('Evidence', 'Доказательства', 'Pierādījumi'), type: 'file', hint: x('Up to 5 files. Leave out secrets and other people’s data.', 'До 5 файлов. Не прикладывайте секреты и чужие данные.', 'Līdz 5 failiem. Nepievienojiet noslēpumus un citu cilvēku datus.') },
          ],
        },
      ],
    }),
    submitted: () => ({
      title: x('The appeal is filed', 'Апелляция подана', 'Apelācija ir iesniegta'),
      crumb,
      lead: x(
        `Case ${APPEAL.id} is registered. A reviewer who is not you makes a first assessment by ${firstDue}.`,
        `Дело ${APPEAL.id} зарегистрировано. Рассматривающий — не вы — даст первую оценку до ${firstDue}.`,
        `Lieta ${APPEAL.id} ir reģistrēta. Izskatītājs, kas neesat jūs, sniegs pirmo vērtējumu līdz ${on(30, 'dec', 2026, '13:40', true)}.`,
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
            [t.case, id(APPEAL.id)],
            ...disputed.slice(0, 1),
            [x('Filed', 'Подана', 'Iesniegta'), filed],
            [x('Decision due', 'Решение до', 'Lēmums līdz'), [decisionDue, x('or the reason of a delay by then', 'или к этому сроку причина задержки', 'vai līdz tam kavēšanās iemesls')]],
            [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('The fact stays counted and is marked “disputed”. The denial stands.', 'Факт продолжает учитываться с отметкой «оспорен». Отказ остаётся в силе.', 'Fakts joprojām tiek skaitīts ar atzīmi «apstrīdēts». Atteikums paliek spēkā.')],
            [x('Filing it', 'Сама подача', 'Pati iesniegšana'), x('Grants nothing and restores nothing', 'Ничего не выдаёт и ничего не возвращает', 'Neko nepiešķir un neko neatjauno')],
          ],
        },
        evidence(false),
      ],
      acts: { trust: toCard },
      events: { review: x('A reviewer takes the case', 'Рассматривающий берёт дело', 'Izskatītājs pieņem lietu') },
    }),
    'in-review': () => ({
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
                [x('Subject', 'Предмет', 'Priekšmets'), [agent.name, id(agent.id)]],
                [x('Evidence', 'Доказательства', 'Pierādījumi'), x('2 files', '2 файла', '2 faili')],
              ],
            },
            {
              title: x(`What ${hotel.name} sees`, `Что видит ${hotel.name}`, `Ko redz ${hotel.name}`),
              rows: [
                [x('Applicant', 'Заявитель', 'Iesniedzējs'), { text: x('Not shown', 'Не показан', 'Netiek rādīts'), withheld: true }],
                [x('Subject', 'Предмет', 'Priekšmets'), [x('Its own record about', 'Его собственная запись про', 'Tās ieraksts par'), id(hotel.link)]],
                [x('Evidence', 'Доказательства', 'Pierādījumi'), { text: x('Not shown: only a question about its record', 'Не показаны: только вопрос о его записи', 'Netiek rādīti: tikai jautājums par tās ierakstu'), withheld: true }],
              ],
            },
          ],
        },
        { ...evidence(false), part: true },
        { kind: 'facts', rows: [[x('Taken into review', 'Взято в работу', 'Pieņemts izskatīšanā'), on(29, 'dec', 2026, '14:05')], [x('Until the decision', 'До решения', 'Līdz lēmumam'), x('The fact is marked “disputed”, and the denial stands', 'Факт отмечен как «оспорен», отказ остаётся в силе', 'Fakts ir atzīmēts kā «apstrīdēts», un atteikums paliek spēkā')]] },
      ],
      acts: { trust: toCard },
      events: {
        accepted: x('The reviewer accepts the correction', 'Рассматривающий принимает исправление', 'Izskatītājs pieņem labojumu'),
        rejected: x('The reviewer rejects the appeal', 'Рассматривающий отклоняет апелляцию', 'Izskatītājs noraida apelāciju'),
        more: x('The reviewer asks for more evidence', 'Рассматривающий запрашивает ещё доказательства', 'Izskatītājs lūdz vēl pierādījumus'),
      },
    }),
    'more-evidence': () => ({
      title: x('The reviewer asks for one file', 'Рассматривающий просит один файл', 'Izskatītājs lūdz vienu failu'),
      crumb,
      lead: x(
        `${REVIEWER} needs the request log of Atlas for ${on(22, 'dec', 2026)}, 18:00 to 18:10 EET. Reply by ${on(2, 'jan', 2027, '13:40')}.`,
        `${REVIEWER} нужен журнал запросов Atlas за ${on(22, 'dec', 2026)}, с 18:00 до 18:10 EET. Ответьте до ${on(2, 'jan', 2027, '13:40')}.`,
        `${REVIEWER} vajadzīgs Atlas pieprasījumu žurnāls par ${on(22, 'dec', 2026)}, no 18:00 līdz 18:10 EET. Atbildiet līdz ${on(2, 'jan', 2027, '13:40', true)}.`,
      ),
      marks: [
        [t.state, ring(x('Waits for you', 'Ждёт вас', 'Gaida jūs'), 'alert')],
        [t.nextStep, x('Your reply', 'Ваш ответ', 'Jūsu atbilde')],
        [t.due, on(2, 'jan', 2027, '13:40')],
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
        {
          kind: 'form',
          action: w.to('reply'),
          submit: x('Send the reply', 'Отправить ответ', 'Nosūtīt atbildi'),
          fields: [
            { name: 'file', label: x('The request log, 18:00 to 18:10 EET', 'Журнал запросов, 18:00–18:10 EET', 'Pieprasījumu žurnāls, 18:00–18:10 EET'), type: 'file', required: true },
            { name: 'note', label: x('Note to the reviewer', 'Заметка рассматривающему', 'Piezīme izskatītājam'), area: true, hint: x('Optional. The hotel does not see it.', 'Необязательно. Отель её не видит.', 'Nav obligāti. Viesnīca to neredz.') },
          ],
        },
      ],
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
        [t.decision, ring(x('Accepted', 'Принято', 'Pieņemts'), 'held')],
        [x('Decided by', 'Решила', 'Izlēma'), { text: REVIEWER, note: x('not the applicant', 'не заявитель', 'nav iesniedzēja') }],
        [x('Decided', 'Решено', 'Izlemts'), decided],
      ],
      blocks: [
        path(2),
        {
          kind: 'facts',
          rows: [
            [x('Basis', 'Основание', 'Pamats'), x('The hotel’s log shows one request with one key, answered late three times', 'В журнале отеля один запрос с одним ключом, на который трижды ответили с опозданием', 'Viesnīcas žurnālā ir viens pieprasījums ar vienu atslēgu, uz kuru trīs reizes atbildēts ar kavēšanos')],
            [x('Correction', 'Исправление', 'Labojums'), [id(APPEAL.correction), x(`points to ${APPEAL.incident}, which is kept`, `ссылается на ${APPEAL.incident}, она сохранена`, `norāda uz ${APPEAL.incident}, kas ir saglabāts`)]],
            [x('Window', 'Окно', 'Logs'), x('Counted again: 0 incidents, 1 before', 'Пересчитано: 0 инцидентов, раньше 1', 'Pārrēķināts: 0 incidentu, iepriekš 1')],
            [x('The earlier denial', 'Прежний отказ', 'Agrākais atteikums'), x('Stays as decided. A new request is decided on the new facts.', 'Остаётся как принят. Новый запрос решается по новым фактам.', 'Paliek, kā pieņemts. Jaunu pieprasījumu izlemj pēc jaunajiem faktiem.')],
            [x('This decision', 'Это решение', 'Šis lēmums'), x('Grants no access by itself', 'Само доступа не даёт', 'Pats piekļuvi nedod')],
          ],
        },
        {
          kind: 'table',
          caption: x('Who was told', 'Кому сообщено', 'Kam paziņots'),
          head: [x('Party', 'Сторона', 'Puse'), x('Told', 'Что сообщено', 'Kas paziņots'), x('When', 'Когда', 'Kad')],
          rows: [
            { cells: [x('You', 'Вы', 'Jūs'), x('The decision and its basis', 'Решение и его основание', 'Lēmums un tā pamats'), decided] },
            { cells: [hotel.name, x(`The corrected cause, so that requests of ${hotel.link} are decided on it`, `Исправленная причина, чтобы запросы ${hotel.link} решались по ней`, `Izlabotais cēlonis, lai ${hotel.link} pieprasījumus izlemtu pēc tā`), decided] },
            { cells: [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), { text: t.nothing, withheld: true }, x('None of them counted this fact', 'Никто из них не учитывал этот факт', 'Neviens no tiem šo faktu neskaitīja')] },
          ],
        },
      ],
      acts: { open: { text: x('History of the recalculation', 'История пересчёта', 'Pārrēķina vēsture'), kind: 'primary' }, trust: x('Open the corrected fact', 'Открыть исправленный факт', 'Atvērt izlaboto faktu') },
    }),
    rejected: () => ({
      title: x('The appeal is rejected', 'Апелляция отклонена', 'Apelācija ir noraidīta'),
      crumb,
      lead: x(
        `The fact stays as recorded, and no right changed. You may ask another reviewer to look at this decision until ${on(13, 'jan', 2027)}.`,
        `Факт остаётся как записан, ни одно право не изменилось. До ${on(13, 'jan', 2027)} вы можете попросить другого рассматривающего пересмотреть это решение.`,
        `Fakts paliek, kā ierakstīts, un neviena tiesība nav mainījusies. Līdz ${on(13, 'jan', 2027, undefined, true)} varat lūgt citu izskatītāju pārskatīt šo lēmumu.`,
      ),
      marks: [
        [t.decision, ring(x('Rejected', 'Отклонено', 'Noraidīts'), 'over')],
        [x('Decided by', 'Решила', 'Izlēma'), REVIEWER],
        [x('Decided', 'Решено', 'Izlemts'), decided],
      ],
      blocks: [
        path(2),
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('Three keys, not one', 'Три ключа, а не один', 'Trīs atslēgas, nevis viena'), status: x('Reason', 'Причина', 'Iemesls'), by: hotel.name, note: x('The hotel’s log shows three requests, each with its own key.', 'В журнале отеля три запроса, у каждого свой ключ.', 'Viesnīcas žurnālā ir trīs pieprasījumi, katram sava atslēga.') },
            { title: x('The log covers another hour', 'Журнал за другой час', 'Žurnāls ir par citu stundu'), status: x('Reason', 'Причина', 'Iemesls'), by: x('Your evidence', 'Ваше доказательство', 'Jūsu pierādījums'), note: x('The attached file starts at 19:00 EET; the incident was at 18:04 EET.', 'Приложенный файл начинается в 19:00 EET, а инцидент был в 18:04 EET.', 'Pievienotais fails sākas 19:00 EET, bet incidents bija 18:04 EET.') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('The fact', 'Факт', 'Fakts'), x(`Counted until ${on(21, 'jan', 2027)}, no longer marked “disputed”`, `Учитывается до ${on(21, 'jan', 2027)}, отметка «оспорен» снята`, `Tiek skaitīts līdz ${on(21, 'jan', 2027, undefined, true)}, atzīme «apstrīdēts» noņemta`)],
            [x('An independent appeal', 'Независимая апелляция', 'Neatkarīga apelācija'), x(`${SECOND} or another reviewer decides it. ${REVIEWER} takes no part.`, `Её решает ${SECOND} или другой рассматривающий. ${REVIEWER} в ней не участвует.`, `To izlemj ${SECOND} vai cits izskatītājs. ${REVIEWER} tajā nepiedalās.`)],
          ],
        },
      ],
      acts: { appeal: { text: x('Ask for an independent appeal', 'Запросить независимую апелляцию', 'Lūgt neatkarīgu apelāciju'), kind: 'primary' }, denial: x('Open the denial', 'Открыть отказ', 'Atvērt atteikumu') },
    }),
    independent: () => ({
      title: x('Sent to another reviewer', 'Передано другому рассматривающему', 'Nodots citam izskatītājam'),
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
            [x('Appeals', 'Что обжалуется', 'Ko pārsūdz'), [x('The rejection of', 'Отклонение дела', 'Lietas noraidījums'), id(APPEAL.id)]],
            [x('He reads', 'Он читает', 'Viņš lasa'), x('The same evidence, the reasons of the rejection and anything you add', 'Те же доказательства, причины отклонения и всё, что вы добавите', 'Tos pašus pierādījumus, noraidījuma iemeslus un visu, ko pievienosiet')],
            [x('His decision', 'Его решение', 'Viņa lēmums'), x('Is the last one inside PactLatch', 'Последнее внутри PactLatch', 'Ir pēdējais PactLatch ietvaros')],
            [x('Until then', 'До тех пор', 'Līdz tam'), x('The fact is counted and the denial stands', 'Факт учитывается, отказ остаётся в силе', 'Fakts tiek skaitīts, un atteikums paliek spēkā')],
          ],
        },
      ],
      acts: { trust: toCard },
    }),
    recalculated: () => ({
      title: x('History of the recalculation', 'История пересчёта', 'Pārrēķina vēsture'),
      crumb,
      lead: x(
        `Each count is kept with the facts it had. The denial of ${denied} can still be reproduced exactly as it was decided.`,
        `Каждый расчёт хранится с фактами, которые в нём были. Отказ от ${denied} по-прежнему можно воспроизвести точно так, как он был принят.`,
        `Katrs aprēķins tiek glabāts ar faktiem, kas tajā bija. ${denied} atteikumu joprojām var atkārtot tieši tā, kā tas pieņemts.`,
      ),
      blocks: [
        path(3),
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
      acts: { trust: x('Open the corrected fact', 'Открыть исправленный факт', 'Atvērt izlaboto faktu') },
    }),
    'reviewer-view': () => ({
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
        [x('Reply due', 'Ответ до', 'Atbilde līdz'), firstDue],
        [x('Decision due', 'Решение до', 'Lēmums līdz'), decisionDue],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            ...disputed.slice(0, 2),
            [x('Applicant', 'Заявитель', 'Iesniedzējs'), { text: PEOPLE.owner, note: x('shown to you only, to rule out a conflict', 'виден только вам, чтобы исключить конфликт', 'redzams tikai jums, lai izslēgtu konfliktu') }],
            [x(`Asked of ${hotel.name}`, `Вопрос к ${hotel.name}`, `Jautājums ${hotel.name}`), x(`Its log for ${hotel.link}, without the applicant’s name`, `Его журнал по ${hotel.link}, без имени заявителя`, `Tās žurnāls par ${hotel.link}, bez iesniedzēja vārda`)],
            [x('Answer of the hotel', 'Ответ отеля', 'Viesnīcas atbilde'), [x('One request, one key, three late answers', 'Один запрос, один ключ, три запоздалых ответа', 'Viens pieprasījums, viena atslēga, trīs novēlotas atbildes'), on(30, 'dec', 2026, '09:50')]],
          ],
        },
        evidence(true),
      ],
      acts: {
        accept: { text: x('Accept the correction', 'Принять исправление', 'Pieņemt labojumu'), kind: 'primary', says: x('The cause is corrected, the window is counted again, and both sides are told.', 'Причина исправляется, окно пересчитывается, обеим сторонам сообщают.', 'Cēlonis tiek izlabots, logs pārrēķināts, un abām pusēm paziņo.') },
        reject: { text: x('Reject the appeal', 'Отклонить апелляцию', 'Noraidīt apelāciju'), says: x('The fact stays. The applicant gets your reasons and may ask another reviewer.', 'Факт остаётся. Заявитель получает ваши причины и может обратиться к другому рассматривающему.', 'Fakts paliek. Iesniedzējs saņem jūsu iemeslus un var vērsties pie cita izskatītāja.') },
        ask: { text: x('Ask for more evidence', 'Запросить доказательства', 'Lūgt pierādījumus'), says: x('The applicant is asked, and the term moves by the days the reply takes.', 'Заявителю отправляют запрос, срок сдвигается на дни ответа.', 'Iesniedzējam nosūta lūgumu, un termiņš pārceļas par atbildes dienām.') },
      },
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
  const first = money(AGREED.total, locale);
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
    [v.fresh, over.fresh ?? ring(x('As of 14:13 EET', 'На 14:13 EET', 'Uz 14:13 EET'), 'open')],
    [v.result, over.result ?? ring(x('Differs from agreed', 'Отличается от согласованного', 'Atšķiras no saskaņotā'), 'alert')],
  ];
  const signature: Rows[number] = [x('What a valid signature shows', 'Что показывает верная подпись', 'Ko rāda derīgs paraksts'), x('Who signed, and that nothing changed since. Not that the recorded fact was true.', 'Кто подписал и что с тех пор ничего не изменено. Но не то, что записанный факт был верен.', 'Kas parakstīja un ka kopš tā laika nekas nav mainīts. Nevis to, ka ierakstītais fakts bija patiess.')];
  const noRecall: Block = {
    kind: 'notice',
    title: x('A downloaded copy cannot be recalled', 'Скачанную копию нельзя отозвать', 'Lejupielādētu kopiju nevar atsaukt'),
    text: x('Withdrawing the packet stops new downloads. A copy already taken stays with its holder.', 'Отзыв досье прекращает новые скачивания. Уже взятая копия остаётся у того, кто её получил.', 'Paketes atsaukšana pārtrauc jaunas lejupielādes. Jau paņemta kopija paliek pie tās turētāja.'),
  };
  const body: Rows = [
    [x('Operation', 'Операция', 'Operācija'), [x('One flight booking', 'Одно бронирование рейса', 'Viena lidojuma rezervācija'), id(IDS.operation)]],
    [x('Agreed first', 'Согласовано сначала', 'Vispirms saskaņots'), [first, x('revision 1', 'версия условий 1', 'noteikumu 1. versija')]],
    [x('Agreed then', 'Согласовано затем', 'Pēc tam saskaņots'), [agreed, x('revision 2: the fee rose', 'версия условий 2: вырос сбор', 'noteikumu 2. versija: pieauga nodeva')]],
    [x('Consent', 'Согласие', 'Piekrišana'), x(`To ${agreed}. It replaced the first consent to ${first}.`, `На ${agreed}. Оно заменило первое согласие на ${first}.`, `Par ${agreed}. Tā aizstāja pirmo piekrišanu par ${first}.`)],
    [x('Operations', 'Операций', 'Operācijas'), x('One. The answer was lost after the record, and the receipt was fetched again.', 'Одна. Ответ потерялся после записи, квитанцию получили повторно.', 'Viena. Atbilde pazuda pēc ieraksta, un kvīts saņemta atkārtoti.')],
    [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), [{ text: charged, tone: 'alert', note: x('disputed', 'оспорено', 'apstrīdēts') }, observed]],
    [x('Booking', 'Бронь', 'Rezervācija'), id(IDS.booking)],
    [x('Receipt', 'Квитанция', 'Kvīts'), [id(IDS.receipt), x(`received by ${air} at 14:13 EET`, `получена ${air} в 14:13 EET`, `${air} saņēma 14:13 EET`)]],
    [x('Gap', 'Пропуск', 'Iztrūkums'), x(`The original payment record stays with ${air}`, `Оригинал платёжной записи остаётся у ${air}`, `Maksājuma ieraksta oriģināls paliek pie ${air}`)],
    [x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), { text: x('None appears', 'Ни один не упомянут', 'Neviens nav minēts'), withheld: true }],
  ];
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
        `These nine statements are enough to settle the dispute with ${air}. What is left out is named in the packet, so the recipient knows the gap is deliberate.`,
        `Этих девяти утверждений достаточно, чтобы разрешить спор с ${air}. Исключённое названо в досье, поэтому получатель знает, что пропуск намеренный.`,
        `Ar šiem deviņiem apgalvojumiem pietiek, lai atrisinātu strīdu ar ${air}. Izslēgtais ir nosaukts paketē, tāpēc saņēmējs zina, ka iztrūkums ir apzināts.`,
      ),
      blocks: [
        path(1),
        {
          kind: 'table',
          caption: x('In the packet, 9 statements', 'В досье, 9 утверждений', 'Paketē, 9 apgalvojumi'),
          head: [x('Field', 'Поле', 'Lauks'), x('Stated by', 'Кто утверждает', 'Kas apgalvo'), x('Why it is needed', 'Зачем нужно', 'Kāpēc vajadzīgs')],
          rows: [
            { cells: [x('Authority at that time', 'Полномочие на тот момент', 'Pilnvara tajā brīdī'), 'PactLatch', x(`The grant: flights up to ${money(airline.limit, locale)}`, `Поручение: перелёты до ${money(airline.limit, locale)}`, `Pilnvarojums: lidojumi līdz ${money(airline.limit, locale)}`)] },
            { cells: [x('Revisions of the terms', 'Версии условий', 'Noteikumu versijas'), air, x(`${first}, then ${agreed}`, `${first}, затем ${agreed}`, `${first}, pēc tam ${agreed}`)] },
            { cells: [x('Consent', 'Согласие', 'Piekrišana'), x(`The owner of ${airline.link}`, `Владелец ${airline.link}`, `${airline.link} īpašnieks`), x('Which total was approved, and when', 'Какой итог одобрен и когда', 'Kura summa apstiprināta un kad')] },
            { cells: [x('Statement of the executor', 'Утверждение исполнителя', 'Izpildītāja apgalvojums'), air, id(IDS.request)] },
            { cells: [{ text: x('Facts of the observer', 'Факты наблюдателя', 'Novērotāja fakti'), part: true }, { text: 'PactLatch', part: true }, { text: x(`The charge read back: ${charged}`, `Перечитанное списание: ${charged}`, `Nolasītais maksājums: ${charged}`), part: true }] },
            { cells: [x('Receipt', 'Квитанция', 'Kvīts'), 'PactLatch', id(IDS.receipt)] },
            { cells: [x('Acknowledgment', 'Подтверждение приёма', 'Saņemšanas apstiprinājums'), air, x('That the receipt arrived', 'Что квитанция получена', 'Ka kvīts ir saņemta')] },
            { cells: [x('Gaps', 'Пропуски', 'Iztrūkumi'), 'PactLatch', x('1 original that is not in the packet', '1 оригинал, которого нет в досье', '1 oriģināls, kura paketē nav')] },
            { cells: [x('Disputed fields', 'Спорные поля', 'Apstrīdētie lauki'), x('You', 'Вы', 'Jūs'), x('The charge on record', 'Списание по записи', 'Maksājums pēc ieraksta')] },
          ],
        },
        {
          kind: 'table',
          caption: x('Left out, 3 fields', 'Исключено, 3 поля', 'Izslēgts, 3 lauki'),
          head: [x('Field', 'Поле', 'Lauks'), x('Why it is left out', 'Почему исключено', 'Kāpēc izslēgts'), x('In the packet', 'В досье', 'Paketē')],
          rows: [
            { cells: [{ text: x(`Your connections at ${SITES.forum.name}, ${SITES.hotel.name} and ${SITES.shop.name}`, `Ваши подключения в ${SITES.forum.name}, ${SITES.hotel.name} и ${SITES.shop.name}`, `Jūsu savienojumi ${SITES.forum.name}, ${SITES.hotel.name} un ${SITES.shop.name}`), withheld: true }, x('Other services are no part of this dispute', 'Другие сервисы не относятся к этому спору', 'Citi pakalpojumi uz šo strīdu neattiecas'), x('Not mentioned at all', 'Не упоминаются вовсе', 'Nav minēti vispār')] },
            { cells: [{ text: x('Your email and phone', 'Ваши почта и телефон', 'Jūsu e-pasts un tālrunis'), withheld: true }, x('Personal contacts', 'Личные контакты', 'Personiskā kontaktinformācija'), x('Named as left out', 'Названы как исключённые', 'Nosaukti kā izslēgti')] },
            { cells: [{ text: x('Document number of the passenger', 'Номер документа пассажира', 'Pasažiera dokumenta numurs'), withheld: true }, x('A charge is settled without it', 'Спор о списании решается без него', 'Strīdu par maksājumu atrisina bez tā'), x('Named as left out', 'Назван как исключённый', 'Nosaukts kā izslēgts')] },
          ],
        },
        { kind: 'facts', rows: [[x('The original receipt', 'Оригинал квитанции', 'Kvīts oriģināls'), x('Not changed. The packet is a derived statement, signed with the list of what it leaves out.', 'Не меняется. Досье — производное утверждение, подписанное вместе со списком исключённого.', 'Netiek mainīts. Pakete ir atvasināts apgalvojums, parakstīts kopā ar izslēgtā sarakstu.')]] },
      ],
      acts: { preview: { text: x(`Preview as ${air}`, `Показать глазами ${air}`, `Skatīt kā ${air}`), kind: 'primary' }, back: x('Change the recipient', 'Изменить получателя', 'Mainīt saņēmēju') },
    }),
    'recipient-view': () => ({
      title: x(`What ${air} will get`, `Что получит ${air}`, `Ko saņems ${air}`),
      crumb,
      lead: x(
        'This is the packet exactly as it will be exported. It covers one operation, and no other service appears in it.',
        'Это досье в точности таким, каким оно будет выгружено. Оно охватывает одну операцию, и других сервисов в нём нет.',
        'Šī ir pakete tieši tāda, kāda tā tiks eksportēta. Tā aptver vienu operāciju, un citu pakalpojumu tajā nav.',
      ),
      blocks: [
        path(2),
        { kind: 'facts', rows: body },
        {
          kind: 'facts',
          rows: [
            [x('Preview and export', 'Предпросмотр и выгрузка', 'Priekšskatījums un eksports'), [x('The same bytes', 'Одни и те же байты', 'Tie paši baiti'), id(PACKET.digest)]],
            [x('Your right to export', 'Ваше право на выгрузку', 'Jūsu tiesības eksportēt'), x('Checked now, and checked again at the export', 'Проверено сейчас и будет проверено снова при выгрузке', 'Pārbaudītas tagad un tiks pārbaudītas vēlreiz eksportējot')],
          ],
        },
        noRecall,
      ],
      acts: { export: { text: x(`Export for ${air}`, `Выгрузить для ${air}`, `Eksportēt ${air}`), kind: 'primary' }, back: x('Change the fields', 'Изменить поля', 'Mainīt laukus') },
      events: { 'right-closed': x('Your right is closed before the export', 'Ваше право закрыто до выгрузки', 'Jūsu tiesības tiek slēgtas pirms eksporta') },
    }),
    exported: () => ({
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
            [x('Inside', 'Внутри', 'Saturs'), x('manifest.json, 9 statements, the chain of corrections, what a check needs, and a page to read and print', 'manifest.json, 9 утверждений, цепочка исправлений, материалы для проверки и страница для чтения и печати', 'manifest.json, 9 apgalvojumi, labojumu ķēde, pārbaudes materiāli un lapa lasīšanai un drukai')],
            [x('Exported', 'Выгружено', 'Eksportēts'), exportedAt],
            [x('Downloads', 'Скачивания', 'Lejupielādes'), ring(x('None yet', 'Пока нет', 'Vēl nav'), 'open')],
            [x('Checked offline', 'Проверка без сети', 'Pārbaude bez tīkla'), x('Five verdicts, each on its own. The file is never uploaded.', 'Пять вердиктов, каждый отдельно. Файл никуда не загружается.', 'Pieci spriedumi, katrs atsevišķi. Fails nekur netiek augšupielādēts.')],
            signature,
          ],
        },
        noRecall,
      ],
      acts: {
        verify: { text: x('Check the packet offline', 'Проверить досье без сети', 'Pārbaudīt paketi bez tīkla'), kind: 'primary' },
        print: x('Open the printed page', 'Открыть печатную страницу', 'Atvērt drukas lapu'),
        correct: x('Issue a correction', 'Выпустить исправление', 'Izdot labojumu'),
        withdraw: { text: x('Stop further downloads', 'Прекратить выдачу', 'Pārtraukt izsniegšanu'), kind: 'quiet' },
      },
      events: { expired: x('24 hours pass', 'Проходят 24 часа', 'Paiet 24 stundas') },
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
            [t.reason, [x('The records of the operation moved with the agent', 'Записи операции перешли вместе с агентом', 'Operācijas ieraksti pārgāja kopā ar aģentu'), id('scope_insufficient')]],
            [x('The draft packet', 'Черновик досье', 'Paketes melnraksts'), x('Deleted. No file was made.', 'Удалён. Файл не создавался.', 'Dzēsts. Fails netika izveidots.')],
            [x('Who may export now', 'Кто может выгрузить теперь', 'Kas tagad drīkst eksportēt'), PEOPLE.receiver],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('The refusal, without the content of the packet', 'Отказ, без содержимого досье', 'Atteikums, bez paketes satura')],
          ],
        },
      ],
      acts: { home: x('Back to the cabinet', 'В кабинет', 'Atpakaļ uz kabinetu') },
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
            [x('Downloaded', 'Скачано', 'Lejupielādēts'), [downloaded, air]],
            [x('That copy', 'Эта копия', 'Šī kopija'), x(`Stays with ${air} and can still be checked offline`, `Остаётся у ${air}, её по-прежнему можно проверить без сети`, `Paliek pie ${air}, un to joprojām var pārbaudīt bez tīkla`)],
            [x('The link now', 'Ссылка сейчас', 'Saite tagad'), x('Says that the download expired, and nothing about the content', 'Сообщает, что срок истёк, и ничего о содержимом', 'Pasaka, ka termiņš beidzies, un neko par saturu')],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('Each access, the download and the expiry, without the content', 'Каждое обращение, скачивание и истечение, без содержимого', 'Katra piekļuve, lejupielāde un termiņa beigas, bez satura')],
          ],
        },
      ],
      acts: { again: { text: x('Preview a new export', 'Подготовить новую выгрузку', 'Sagatavot jaunu eksportu'), kind: 'primary' }, dispute: x('Back to the dispute', 'Назад к спору', 'Atpakaļ pie strīda') },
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
            { cells: [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), ring(x(`Not available: held by ${air}`, `Недоступен: хранится у ${air}`, `Nav pieejams: glabā ${air}`), 'alert'), x(`Read back by PactLatch at 14:13 EET. Nobody outside ${air} saw the record itself.`, `Перечитано PactLatch в 14:13 EET. Саму запись никто вне ${air} не видел.`, `PactLatch nolasīja 14:13 EET. Pašu ierakstu ārpus ${air} neviens nav redzējis.`)] },
          ],
        },
        { kind: 'facts', rows: [[x('To close the gap', 'Чтобы закрыть пропуск', 'Lai novērstu iztrūkumu'), x(`${air} can add the record to its own reply. A correction then links the two.`, `${air} может приложить запись к своему ответу. Тогда исправление свяжет оба документа.`, `${air} var pievienot ierakstu savai atbildei. Tad labojums sasaistīs abus dokumentus.`)], signature] },
      ],
      acts: { verify: x('See the five verdicts', 'Открыть пять вердиктов', 'Atvērt piecus spriedumus'), back: x('Back to the export', 'К выгрузке', 'Atpakaļ pie eksporta') },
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
      acts: { 'trust-set': { text: x('Choose trusted keys', 'Выбрать доверенные ключи', 'Izvēlēties uzticamās atslēgas'), kind: 'primary' }, verify: x('Check again', 'Проверить снова', 'Pārbaudīt vēlreiz') },
    }),
    correction: () => ({
      title: x('A correction was issued', 'Выпущено исправление', 'Izdots labojums'),
      crumb: PACKET.correction,
      lead: x(
        `Packet ${PACKET.correction} corrects one statement and points to ${IDS.packet}. The first packet is not changed, and its signature still holds.`,
        `Досье ${PACKET.correction} исправляет одно утверждение и ссылается на ${IDS.packet}. Первое досье не изменено, его подпись по-прежнему верна.`,
        `Pakete ${PACKET.correction} izlabo vienu apgalvojumu un norāda uz ${IDS.packet}. Pirmā pakete nav mainīta, un tās paraksts joprojām ir derīgs.`,
      ),
      marks: five({ fresh: ring(x('Corrected at 16:40 EET', 'Исправлено в 16:40 EET', 'Labots 16:40 EET'), 'alert') }),
      blocks: [
        {
          kind: 'compare',
          caption: x('The first packet and its correction', 'Первое досье и его исправление', 'Pirmā pakete un tās labojums'),
          cols: [x('First packet', 'Первое досье', 'Pirmā pakete'), x('Correction', 'Исправление', 'Labojums')],
          same: x('The same', 'То же', 'Tas pats'),
          rows: [
            { term: x('Consent: revision of the terms', 'Согласие: версия условий', 'Piekrišana: noteikumu versija'), a: x('Revision 1', 'Версия условий 1', 'Noteikumu 1. versija'), b: x('Revision 2', 'Версия условий 2', 'Noteikumu 2. versija'), changed: true, why: x('A slip in the derived statement. The original receipt always said revision 2.', 'Ошибка в производном утверждении. В оригинале квитанции всегда стояла версия 2.', 'Kļūda atvasinātajā apgalvojumā. Kvīts oriģinālā vienmēr bija 2. versija.') },
            { term: x('The other 8 statements', 'Остальные 8 утверждений', 'Pārējie 8 apgalvojumi'), both: x('Carried over unchanged', 'Перенесены без изменений', 'Pārnesti bez izmaiņām') },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Corrects', 'Исправляет', 'Labo'), id(IDS.packet)],
            [x(`${air} was told`, `${air} сообщено`, `${air} paziņots`), on(29, 'dec', 2026, '16:42')],
            [x('A holder of the first copy', 'Держатель первой копии', 'Pirmās kopijas turētājs'), x('Learns of the correction only from a fresh check. Offline, later events are not known.', 'Узнаёт об исправлении только при свежей проверке. Без сети более поздние события неизвестны.', 'Par labojumu uzzina tikai svaigā pārbaudē. Bez tīkla vēlāki notikumi nav zināmi.')],
          ],
        },
      ],
      acts: { verify: x('Check the correction offline', 'Проверить исправление без сети', 'Pārbaudīt labojumu bez tīkla'), back: x('Back to the first packet', 'К первому досье', 'Atpakaļ pie pirmās paketes') },
    }),
    'incomplete-observation': () => ({
      title: x('Paid, ticket not known', 'Оплачено, о билете неизвестно', 'Samaksāts, par biļeti nav zināms'),
      crumb,
      lead: x(
        'The signature is valid and shows who signed. It does not show that a ticket was issued: ticketing did not answer, so the result stays unknown.',
        'Подпись верна и показывает, кто подписал. Она не показывает, что билет выпущен: система билетов не ответила, поэтому результат остаётся неизвестным.',
        'Paraksts ir derīgs un rāda, kas parakstīja. Tas nerāda, ka biļete ir izdota: biļešu sistēma neatbildēja, tāpēc rezultāts paliek nezināms.',
      ),
      marks: five({ complete: ring(x('Ticket issue missing', 'Нет факта о выпуске билета', 'Trūkst fakta par biļeti'), 'alert'), result: ring(x('Not known', 'Неизвестен', 'Nav zināms'), 'open') }),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: x('Booking', 'Бронирование', 'Rezervācija'), status: ring(x('Seat held', 'Место удержано', 'Vieta rezervēta'), 'held'), by: x(`${air} reservations`, `Система бронирования ${air}`, `${air} rezervāciju sistēma`), rows: [[x('Read back', 'Перечитано', 'Nolasīts'), observed]] },
            { title: x('Payment', 'Оплата', 'Maksājums'), status: ring(x('Charge confirmed', 'Списание подтверждено', 'Maksājums apstiprināts'), 'held'), by: x(`${air} payments`, `Платёжная система ${air}`, `${air} maksājumu sistēma`), rows: [[x('Read back', 'Перечитано', 'Nolasīts'), observed]] },
            { title: x('Ticket issue', 'Выпуск билета', 'Biļetes izdošana'), status: ring(x('Not known: ticketing did not answer', 'Неизвестно: система билетов не ответила', 'Nav zināms: biļešu sistēma neatbildēja'), 'open'), by: x(`${air} ticketing`, `Система выпуска билетов ${air}`, `${air} biļešu sistēma`), note: x('A confirmed payment is not an issued ticket.', 'Подтверждённая оплата — не выпущенный билет.', 'Apstiprināts maksājums nav izdota biļete.') },
          ],
        },
        { kind: 'facts', rows: [signature, [t.nextStep, x('Read the status again. When ticketing answers, a correction adds the fact.', 'Перечитать статус. Когда система билетов ответит, исправление добавит факт.', 'Nolasīt statusu vēlreiz. Kad biļešu sistēma atbildēs, labojums pievienos faktu.')]] },
      ],
      acts: { verify: x('See the five verdicts', 'Открыть пять вердиктов', 'Atvērt piecus spriedumus'), back: x('Back to the export', 'К выгрузке', 'Atpakaļ pie eksporta') },
    }),
    'in-dispute': () => ({
      title: x('One field is disputed', 'Одно поле оспорено', 'Viens lauks ir apstrīdēts'),
      crumb,
      lead: x(
        `You approved ${agreed}, and the record of ${air} says ${charged}. The packet carries both statements and marks the field; it does not say who is right.`,
        `Вы одобрили ${agreed}, а в записи ${air} стоит ${charged}. Досье содержит оба утверждения и помечает поле; кто прав, оно не говорит.`,
        `Jūs apstiprinājāt ${agreed}, bet ${air} ierakstā ir ${charged}. Pakete satur abus apgalvojumus un atzīmē lauku; kam taisnība, tā nesaka.`,
      ),
      marks: five({ result: ring(x('Disputed', 'Оспорен', 'Apstrīdēts'), 'alert') }),
      blocks: [
        {
          kind: 'table',
          caption: x('The amounts in the packet', 'Суммы в досье', 'Summas paketē'),
          head: [x('Field', 'Поле', 'Lauks'), x('Stated by', 'Кто утверждает', 'Kas apgalvo'), x('Value', 'Значение', 'Vērtība'), x('Mark', 'Отметка', 'Atzīme')],
          num: [2],
          rows: [
            { cells: [x('Total you approved', 'Одобренный вами итог', 'Jūsu apstiprinātā summa'), x('You and the receipt', 'Вы и квитанция', 'Jūs un kvīts'), agreed, x('Not disputed', 'Не оспорено', 'Nav apstrīdēts')] },
            { cells: [x('Charge on record', 'Списание по записи', 'Maksājums pēc ieraksta'), x(`${air} payments`, `Платёжная система ${air}`, `${air} maksājumu sistēma`), charged, ring(x('Disputed', 'Оспорено', 'Apstrīdēts'), 'alert')] },
            { cells: [x('Difference', 'Разница', 'Starpība'), 'PactLatch', money(DELTA, locale), ring(x('Disputed', 'Оспорено', 'Apstrīdēts'), 'alert')] },
          ],
        },
        { kind: 'facts', rows: [[x('Dispute', 'Спор', 'Strīds'), [id(IDS.dispute), x('open, in investigation', 'открыт, идёт разбор', 'atvērts, notiek izmeklēšana')]], [x('The mark', 'Отметка', 'Atzīme'), x('Says a field is contested. It is not one of the five verdicts and changes none.', 'Говорит, что поле оспаривается. Это не один из пяти вердиктов, и ни один из них она не меняет.', 'Pasaka, ka lauks tiek apstrīdēts. Tā nav viens no pieciem spriedumiem un nevienu nemaina.')]] },
      ],
      acts: { dispute: x('Open the dispute', 'Открыть спор', 'Atvērt strīdu'), back: x('Back to the export', 'К выгрузке', 'Atpakaļ pie eksporta') },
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
      acts: { new: x('Assemble a new packet', 'Собрать новое досье', 'Sagatavot jaunu paketi'), dispute: x('Back to the dispute', 'Назад к спору', 'Atpakaļ pie strīda') },
    }),
  };
  return states[state]?.();
};

export const d14: Record<string, Entry> = {
  'D14-TRUST': { build: trust, frame: 'console', nav: 'trust', base: 'facts', noun: ['the trust facts', 'факты доверия', 'uzticamības fakti'], part: ['The history at each service', 'история в каждом сервисе', 'vēsture katrā pakalpojumā'] },
  'D14-POLICY': { build: policy, frame: 'console', nav: 'admission', base: 'rules', noun: ['the admission rules', 'правила допуска', 'pielaides noteikumi'], part: ['The author of the version in force', 'автор действующей версии', 'spēkā esošās versijas autors'] },
  'D14-MODERATION': { build: moderation, frame: 'console', nav: 'moderation', base: 'queue', noun: ['the moderation queue', 'очередь модерации', 'moderēšanas rinda'], part: ['The time of the next reply of each case', 'срок следующего ответа по каждому делу', 'katras lietas nākamās atbildes termiņš'] },
  'D14-APPEAL': {
    build: appeal,
    frame: 'console',
    nav: 'trust',
    base: 'in-review',
    // The route carries {id}, which the wire fills with the agent's identifier: an appeal has its own number.
    path: `/appeals/${APPEAL.id}`,
    noun: ['the appeal', 'апелляция', 'apelācija'],
    part: ['The attached evidence', 'приложенные доказательства', 'pievienotie pierādījumi'],
    says: {
      stale: ['The state of the case may have moved since this was loaded. Refresh before you reply.', 'С момента загрузки состояние дела могло измениться. Обновите страницу, прежде чем отвечать.', 'Kopš ielādes lietas stāvoklis var būt mainījies. Atsvaidziniet, pirms atbildat.'],
    },
  },
  'D14-PACKET': {
    build: packet,
    frame: 'console',
    nav: 'trust',
    base: 'fields',
    path: `/disputes/packets/${IDS.packet}`,
    noun: ['the dispute packet', 'досье спора', 'strīda pakete'],
    part: ['The facts of the observer', 'факты наблюдателя', 'novērotāja fakti'],
    says: {
      offline: ['This was loaded at 14:10 EET and is not current. Nothing is exported or withdrawn until the connection returns.', 'Это загружено в 14:10 EET и уже не актуально. Пока соединение не вернётся, ничего не выгружается и не отзывается.', 'Tas ielādēts 14:10 EET un vairs nav aktuāls. Kamēr savienojums neatgriežas, nekas netiek eksportēts un nekas netiek atsaukts.'],
    },
  },
};
