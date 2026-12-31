// D12: consent and grants. The decision on rights and disclosure, and one grant as three values: what was granted, what the site allows, what the agent can do now.
// Every name, identifier, amount and moment is fictional.
import { LIMITS, NOW, SITES, agent, airline, money, type Locale, type SiteId } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Tone } from '../../site/spec';
import type { AppBuild, AppSpec, Entry, Frame } from '../spec';
import { ORG, PEOPLE, when } from './common';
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
  const t = {
    right: x('Right', 'Право', 'Tiesības'),
    read: x('Read threads', 'Читать темы', 'Lasīt tēmas'),
    draft: x('Prepare drafts', 'Готовить черновики', 'Sagatavot melnrakstus'),
    publish: x('Publish posts', 'Публиковать записи', 'Publicēt ierakstus'),
    search: x('Search rooms', 'Искать номера', 'Meklēt numurus'),
    reserve: x('Reserve a room', 'Бронировать номер', 'Rezervēt numuru'),
    book: x('Book flights', 'Бронировать рейсы', 'Rezervēt lidojumus'),
    grant: x('Grant', 'Выдать', 'Piešķirt'),
    noGrant: x('Do not grant', 'Не выдавать', 'Nepiešķirt'),
    refuse: x('Refuse', 'Отказаться', 'Atteikties'),
    granted: x('Granted', 'Выдано', 'Piešķirts'),
    notGranted: x('Not granted', 'Не выдано', 'Nav piešķirts'),
    asked: x('Asked', 'Запрошено', 'Prasīts'),
    revoked: x('Until you revoke', 'До отзыва', 'Līdz atsaukšanai'),
    service: x('Service', 'Сервис', 'Pakalpojums'),
    agent: x('Agent', 'Агент', 'Aģents'),
    term: x('Term', 'Срок', 'Termiņš'),
    purpose: x('Purpose', 'Цель', 'Mērķis'),
    where: x('Where', 'Где', 'Kur'),
    limit: x('Limit', 'Лимит', 'Limits'),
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
    as: x('as', 'как', 'kā'),
    meterHead: [x('Measure', 'Показатель', 'Rādītājs'), x('Now', 'Сейчас', 'Tagad'), x('Limit', 'Предел', 'Robeža'), x('How it is known', 'Откуда известно', 'Kā zināms')] as [string, string, string, string],
    widen: x('To allow more', 'Чтобы разрешить больше', 'Lai atļautu vairāk'),
    widenSaid: x(
      'Not from this page. The agent asks again, and you decide on that request with its purpose and its limits.',
      'Не с этой страницы. Агент запрашивает снова, и вы решаете по этому запросу с его целью и лимитами.',
      'Ne no šīs lapas. Aģents prasa vēlreiz, un jūs lemjat par šo pieprasījumu ar tā mērķi un limitiem.',
    ),
  };
  return { x, eur, day, t, until: when(locale).until };
};

const consent: AppBuild = (state, locale, w) => {
  const { x, eur, day, t, until } = kit(locale);
  const forum = gate(locale, SITES.forum.name, SITES.forum.domain);
  const hotel = gate(locale, SITES.hotel.name, SITES.hotel.domain);
  const air = gate(locale, airline.name, airline.domain);
  const limit = eur(airline.limit);
  const asked = eur(ASKED);
  // The one list of what a service learns about the agent. It is the same four lines at every service.
  const disclosed = (name: string, link: string): Block => ({
    kind: 'facts',
    rows: [
      [x(`Name at ${name}`, `Имя в ${name}`, `Vārds pakalpojumā ${name}`), mono(link)],
      [x('Publisher', 'Издатель', 'Izdevējs'), [agent.publisher, ring(x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), 'held')]],
      [x('Version', 'Версия', 'Versija'), [agent.version, ring(x('Not verified', 'Не проверена', 'Nav pārbaudīta'), 'open')]],
      [x('Mark', 'Отметка', 'Atzīme'), x('"Agent": the service always sees that this is not a person', '«Агент»: сервис всегда видит, что это не человек', '«Aģents»: pakalpojums vienmēr redz, ka tas nav cilvēks')],
      [x('Nothing else', 'Больше ничего', 'Nekas cits'), { text: x('Not your name, not the identifier of Atlas, not its other connections', 'Ни ваше имя, ни идентификатор Atlas, ни другие его подключения', 'Ne jūsu vārds, ne Atlas identifikators, ne citi tā savienojumi'), withheld: true }],
    ],
  });
  const pick = (name: string, label: string, hint: string): Field => ({ name, label, hint, required: true, choices: [['grant', t.grant], ['no', t.noGrant]] });
  const perPost = x(
    'Cannot be a standing right. Quay Forum takes each post only with your approval of that post.',
    'Не может быть постоянным правом. Quay Forum принимает каждую запись только с вашим одобрением этой записи.',
    'Nevar būt pastāvīgas tiesības. Quay Forum pieņem katru ierakstu tikai ar jūsu apstiprinājumu šim ierakstam.',
  );
  const refused = x(
    'Nothing is granted and nothing more is disclosed. The agent gets a final answer and does not ask again on its own.',
    'Ничего не выдаётся и ничего сверх прежнего не раскрывается. Агент получает окончательный ответ и сам повторно не спрашивает.',
    'Nekas netiek piešķirts, un nekas papildus netiek atklāts. Aģents saņem galīgu atbildi un pats atkārtoti nejautā.',
  );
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
    [x('In total', 'Всего', 'Kopā'), limit],
    [x('One booking', 'Одна бронь', 'Viena rezervācija'), x(`up to ${limit}`, `до ${limit}`, `līdz ${limit}`)],
    [x('Bookings', 'Броней', 'Rezervāciju skaits'), x('No more than 2', 'Не более 2', 'Ne vairāk kā 2')],
    [t.term, x(`until ${until}`, `до ${until}`, `līdz ${until}`)],
    [t.environment, t.test],
    [x('Valid at', 'Действует в', 'Derīgs pakalpojumā'), mono(airline.domain)],
    [t.passing, t.off],
  ];
  const states: Record<string, () => AppSpec> = {
    'requested-granted': () => ({
      title: x('Quay Forum asks for three rights', 'Quay Forum просит три права', 'Quay Forum prasa trīs tiesības'),
      frame: forum,
      lead: x(
        'Atlas wants to act at Quay Forum as member-42. Decide on each right yourself: nothing is chosen for you, and you can refuse all of it.',
        'Atlas хочет действовать на Quay Forum как member-42. Решите по каждому праву сами: за вас ничего не выбрано, и отказать можно во всём.',
        'Atlas vēlas rīkoties Quay Forum kā member-42. Lemiet par katrām tiesībām pats: jūsu vietā nekas nav izvēlēts, un atteikt var visu.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('3 rights asked by Quay Forum for Atlas', '3 права, запрошенные Quay Forum для Atlas', '3 tiesības, ko Quay Forum prasa aģentam Atlas'),
          head: [t.right, t.purpose, t.where, t.term, t.limit],
          rows: [
            { cells: [t.read, x('To find the threads you follow', 'Находить темы, за которыми вы следите', 'Atrast tēmas, kurām sekojat'), x('Public sections', 'Открытые разделы', 'Publiskās sadaļas'), t.revoked, x('Reading only', 'Только чтение', 'Tikai lasīšana')] },
            { cells: [t.draft, x('To prepare replies for you to check', 'Готовить ответы, которые вы проверите', 'Sagatavot atbildes, ko pārbaudīsiet'), x('Drafts of member-42', 'Черновики member-42', 'member-42 melnraksti'), t.revoked, x('Nobody else sees a draft', 'Черновик не видит никто другой', 'Melnrakstu neredz neviens cits')] },
            { cells: [t.publish, x('To post the replies', 'Публиковать ответы', 'Publicēt atbildes'), x('Public sections', 'Открытые разделы', 'Publiskās sadaļas'), x('Each post', 'Каждая запись', 'Katrs ieraksts'), ring(x('Needs a person', 'Нужен человек', 'Vajadzīgs cilvēks'), 'open')] },
          ],
        },
        {
          kind: 'form',
          action: w.to('grant-selected'),
          submit: x('Grant what I chose', 'Выдать выбранное', 'Piešķirt izvēlēto'),
          cancel: w.link('deny', x('Refuse all', 'Отказать во всём', 'Atteikt visu'), 'quiet'),
          fields: [
            pick('read', t.read, x('Until you revoke it', 'Пока вы не отзовёте', 'Līdz atsaucat')),
            pick('draft', t.draft, x('Until you revoke it', 'Пока вы не отзовёте', 'Līdz atsaucat')),
            { name: 'publish', label: t.publish, readonly: true, value: x('Cannot be granted here', 'Здесь выдать нельзя', 'Šeit piešķirt nevar'), hint: perPost },
          ],
        },
        { kind: 'head', text: x('What Quay Forum learns about Atlas', 'Что Quay Forum узнаёт об Atlas', 'Ko Quay Forum uzzina par Atlas') },
        disclosed(SITES.forum.name, SITES.forum.link),
        { kind: 'acts', links: [w.link('disclosure', x('Required and optional details', 'Обязательные и необязательные сведения', 'Obligātās un izvēles ziņas'), 'quiet')] },
      ],
      events: { expired: x('Nobody decided in time: the request expired', 'Никто не решил вовремя: запрос истёк', 'Neviens laikus nelēma: pieprasījums beidzās') },
    }),
    'partial-grant': () => ({
      title: x('Read and draft are granted; publishing is not', 'Чтение и черновики выданы; публикация — нет', 'Lasīšana un melnraksti piešķirti; publicēšana nav'),
      frame: forum,
      lead: x(
        'Atlas can read and prepare drafts at Quay Forum as member-42. It cannot publish: that was asked and not granted, and the forum refuses it before anything is written.',
        'Atlas может читать и готовить черновики на Quay Forum как member-42. Публиковать он не может: это было запрошено и не выдано, и форум отказывает до любой записи.',
        'Atlas var lasīt un sagatavot melnrakstus Quay Forum kā member-42. Publicēt tas nevar: tas tika prasīts un nav piešķirts, un forums atsaka, pirms kaut kas tiek ierakstīts.',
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
            [x('Recorded', 'Записано', 'Ierakstīts'), day('14:10')],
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
        'Four details are required: without them Atlas cannot be connected. One more is optional and stays off until you turn it on.',
        'Четыре сведения обязательны: без них Atlas подключить нельзя. Ещё одно необязательно и остаётся выключенным, пока вы его не включите.',
        'Četras ziņas ir obligātas: bez tām Atlas pievienot nevar. Vēl viena ir izvēles un paliek izslēgta, līdz to ieslēdzat.',
      ),
      blocks: [
        { kind: 'head', text: x('Required', 'Обязательные', 'Obligātās') },
        disclosed(SITES.forum.name, SITES.forum.link),
        { kind: 'head', text: x('Optional', 'Необязательные', 'Izvēles') },
        {
          kind: 'form',
          action: w.to('continue'),
          submit: x('Keep this and go back to the rights', 'Сохранить и вернуться к правам', 'Saglabāt un atgriezties pie tiesībām'),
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
      lead: x(
        'This is a new decision about one field. What you agreed with Hotel Linden on 12 Dec 2026 stays exactly as it was, whatever you answer here.',
        'Это новое решение об одном поле. То, о чём вы договорились с Hotel Linden 12 декабря 2026, остаётся в точности прежним, что бы вы здесь ни ответили.',
        'Šis ir jauns lēmums par vienu lauku. Tas, par ko vienojāties ar Hotel Linden 2026. gada 12. decembrī, paliek tieši tāds pats, lai ko jūs šeit atbildētu.',
      ),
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
              ],
            },
            {
              title: x('Agreed on 12 Dec 2026, unchanged', 'Согласовано 12 декабря 2026, без изменений', 'Saskaņots 2026. gada 12. decembrī, bez izmaiņām'),
              rows: [
                [x('Hotel Linden knows', 'Hotel Linden знает', 'Hotel Linden zina'), [mono(SITES.hotel.link), x('publisher, version, the mark "Agent"', 'издатель, версия, отметка «Агент»', 'izdevējs, versija, atzīme «Aģents»')]],
                [x('Rights', 'Права', 'Tiesības'), x(`Search, reserve up to ${eur(HOTEL_LIMIT)}`, `Поиск, бронирование до ${eur(HOTEL_LIMIT)}`, `Meklēšana, rezervēšana līdz ${eur(HOTEL_LIMIT)}`)],
              ],
            },
          ],
        },
        // Each decision is its own record: the one made at another service is one press away and is not touched by this one.
        { kind: 'facts', rows: [[x('Another decision of yours, not touched by this one', 'Другое ваше решение, это его не затрагивает', 'Cits jūsu lēmums, šis to neskar'), { text: x('Quay Forum: reading and drafts granted, publishing not', 'Quay Forum: чтение и черновики разрешены, публикация нет', 'Quay Forum: lasīšana un melnraksti atļauti, publicēšana nav'), href: w.to('earlier') }]] },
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
    }),
    'extension-granted': () => ({
      title: x('Hotel Linden now receives one more field', 'Hotel Linden теперь получает ещё одно поле', 'Hotel Linden tagad saņem vēl vienu lauku'),
      frame: hotel,
      lead: x(
        'The field "What Atlas does" is shared with Hotel Linden from now on. It is a separate decision with its own record; the decision of 12 Dec 2026 was not rewritten.',
        'Поле «Чем занимается Atlas» с этого момента сообщается Hotel Linden. Это отдельное решение со своей записью; решение от 12 декабря 2026 не переписано.',
        'Lauks «Ko Atlas dara» turpmāk tiek paziņots Hotel Linden. Tas ir atsevišķs lēmums ar savu ierakstu; 2026. gada 12. decembra lēmums nav pārrakstīts.',
      ),
      marks: [
        [x('This decision', 'Это решение', 'Šis lēmums'), ring(x('Recorded', 'Записано', 'Ierakstīts'), 'held', day('14:10'))],
        [x('The earlier decision', 'Прежнее решение', 'Iepriekšējais lēmums'), ring(x('Unchanged', 'Без изменений', 'Nemainīts'), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Shared now', 'Сообщается теперь', 'Tagad tiek paziņots'), x('What Atlas does: "Books travel for its owner"', 'Чем занимается Atlas: «Бронирует поездки для владельца»', 'Ko Atlas dara: «Rezervē ceļojumus īpašniekam»')],
            [x('Rights of Atlas there', 'Права Atlas там', 'Atlas tiesības tur'), x('The same as before', 'Те же, что и раньше', 'Tās pašas, kas iepriekš')],
            [x('To stop sharing it', 'Чтобы перестать сообщать', 'Lai pārtrauktu paziņošanu'), x('Open the passport of Atlas and withdraw the field', 'Откройте паспорт Atlas и отзовите поле', 'Atveriet Atlas pasi un atsauciet lauku')],
          ],
        },
      ],
      acts: {
        open: { text: x('See what Hotel Linden sees', 'Посмотреть, что видит Hotel Linden', 'Skatīt, ko redz Hotel Linden'), kind: 'primary' },
        connections: { text: t.connections, kind: 'quiet' },
      },
    }),
    'version-change': () => ({
      title: x('Atlas was updated to version 2.2', 'Atlas обновлён до версии 2.2', 'Atlas atjaunināts uz versiju 2.2'),
      frame: forum,
      lead: x(
        'Your consent names version 2.1. Version 2.2 says it can also publish, so the earlier consent does not pass to it on its own: you decide again.',
        'В вашем согласии названа версия 2.1. Версия 2.2 заявляет, что умеет ещё и публиковать, поэтому прежнее согласие само на неё не переходит: вы решаете заново.',
        'Jūsu piekrišanā ir nosaukta versija 2.1. Versija 2.2 paziņo, ka prot arī publicēt, tāpēc iepriekšējā piekrišana uz to pati nepāriet: jūs lemjat no jauna.',
      ),
      blocks: [
        {
          kind: 'compare',
          caption: x('What version 2.1 holds and what version 2.2 asks', 'Что есть у версии 2.1 и что просит версия 2.2', 'Kas ir versijai 2.1 un ko prasa versija 2.2'),
          cols: [x('Version 2.1, agreed', 'Версия 2.1, согласовано', 'Versija 2.1, saskaņots'), x('Version 2.2, asked', 'Версия 2.2, запрошено', 'Versija 2.2, prasīts')],
          same: x('The same in both', 'Одинаково в обеих', 'Vienādi abās'),
          rows: [
            { term: t.read, both: t.revoked },
            { term: t.draft, both: t.revoked },
            { term: t.publish, a: x('Not declared', 'Не заявлено', 'Nav deklarēts'), b: t.asked, changed: true, why: perPost },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Who says it is 2.2', 'Кто сообщает версию 2.2', 'Kas ziņo versiju 2.2'), [x('The publisher, fernhill.example', 'Издатель, fernhill.example', 'Izdevējs, fernhill.example'), ring(x('Not verified', 'Не проверена', 'Nav pārbaudīta'), 'open')]],
            [x('Until you decide', 'Пока вы не решили', 'Kamēr neesat lēmis'), x('Version 2.2 can do nothing at Quay Forum', 'Версия 2.2 ничего не может на Quay Forum', 'Versija 2.2 Quay Forum neko nevar')],
          ],
        },
      ],
      acts: {
        grant: {
          text: x('Keep read and draft for version 2.2', 'Оставить чтение и черновики версии 2.2', 'Paturēt lasīšanu un melnrakstus versijai 2.2'),
          says: x('Version 2.2 gets the two rights version 2.1 had. Publishing is not granted.', 'Версия 2.2 получает два права, которые были у версии 2.1. Публикация не выдаётся.', 'Versija 2.2 saņem abas tiesības, kas bija versijai 2.1. Publicēšana netiek piešķirta.'),
        },
        deny: {
          text: t.refuse,
          says: x('Version 2.2 gets nothing at Quay Forum.', 'Версия 2.2 не получает на Quay Forum ничего.', 'Versija 2.2 Quay Forum nesaņem neko.'),
        },
      },
    }),
    'two-approvers': () => ({
      title: x('One of two approvals is recorded', 'Записано одно из двух одобрений', 'Ierakstīts viens no diviem apstiprinājumiem'),
      frame: { signed: true, user: PEOPLE.curator },
      lead: x(
        'Giving Courier back the right to write needs two different people. Yours is recorded; the second person has been asked, and nothing is granted until they answer.',
        'Чтобы вернуть Courier право записи, нужны два разных человека. Ваше одобрение записано; второго человека попросили, и до его ответа ничего не выдаётся.',
        'Lai atdotu Courier rakstīšanas tiesības, vajadzīgi divi dažādi cilvēki. Jūsu apstiprinājums ir ierakstīts; otrs cilvēks ir uzaicināts, un līdz viņa atbildei nekas netiek piešķirts.',
      ),
      blocks: [
        {
          kind: 'parts',
          ordered: true,
          items: [
            { title: PEOPLE.curator, status: ring(x('Approved', 'Одобрено', 'Apstiprināts'), 'held', day('14:02')), by: x('You, as the new curator of Courier', 'Вы, как новый куратор Courier', 'Jūs kā jaunais Courier kurators') },
            { title: PEOPLE.owner, status: ring(x('Awaited', 'Ожидается', 'Tiek gaidīts'), 'open'), by: x(`Asked at 14:02 EET as the owner of ${ORG.name}. You cannot give this approval yourself.`, `Запрошен в 14:02 EET как владелец ${ORG.name}. Вы не можете дать это одобрение сами.`, `Uzaicināts plkst. 14:02 EET kā ${ORG.name} īpašnieks. Šo apstiprinājumu jūs pats dot nevarat.`) },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('What is decided', 'О чём решение', 'Par ko ir lēmums'), x('Courier writes drafts again in the section Announcements of Quay Forum', 'Courier снова пишет черновики в разделе Announcements на Quay Forum', 'Courier atkal raksta melnrakstus Quay Forum sadaļā Announcements')],
            [t.environment, t.live],
            [x('Until both approve', 'Пока не одобрят оба', 'Kamēr nav apstiprinājuši abi'), ring(x('Courier can only read', 'Courier может только читать', 'Courier var tikai lasīt'), 'lit')],
            [x('If the second person refuses', 'Если второй человек откажет', 'Ja otrs cilvēks atteiks'), x('Your approval lapses and nothing is granted', 'Ваше одобрение теряет силу, ничего не выдаётся', 'Jūsu apstiprinājums zaudē spēku, nekas netiek piešķirts')],
          ],
        },
      ],
      events: {
        'second-approved': x(`${PEOPLE.owner} approved`, `${PEOPLE.owner} одобрил`, `${PEOPLE.owner} apstiprināja`),
        'second-refused': x(`${PEOPLE.owner} refused`, `${PEOPLE.owner} отказал`, `${PEOPLE.owner} atteica`),
      },
    }),
    'hotel-limits': () => ({
      title: x('Hotel Linden asks to reserve rooms', 'Hotel Linden просит право бронировать номера', 'Hotel Linden prasa tiesības rezervēt numurus'),
      frame: hotel,
      lead: x(
        `Atlas could reserve without asking you only when two limits hold together: no more than ${eur(HOTEL_LIMIT)}, and free cancellation. If either fails, the booking comes to you.`,
        `Atlas сможет бронировать, не спрашивая вас, только когда соблюдены сразу два ограничения: не дороже ${eur(HOTEL_LIMIT)} и с бесплатной отменой. Если хотя бы одно не соблюдено, бронь приходит к вам.`,
        `Atlas varēs rezervēt, jums nejautājot, tikai tad, ja vienlaikus ir spēkā divi ierobežojumi: ne vairāk kā ${eur(HOTEL_LIMIT)} un bezmaksas atcelšana. Ja kaut viens nav spēkā, rezervācija nonāk pie jums.`,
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
            [t.search, x('Asked too. It changes nothing and costs nothing.', 'Тоже запрошено. Ничего не меняет и ничего не стоит.', 'Arī prasīts. Neko nemaina un neko nemaksā.')],
            [t.term, x('Until 31 Jan 2027', 'До 31 января 2027', 'Līdz 2027. gada 31. janvārim')],
            [x('Hotel Linden learns', 'Hotel Linden узнаёт', 'Hotel Linden uzzina'), [mono(SITES.hotel.link), x('publisher, version, the mark "Agent"', 'издатель, версия, отметка «Агент»', 'izdevējs, versija, atzīme «Aģents»')]],
          ],
        },
      ],
      acts: {
        grant: {
          text: x('Grant with both limits', 'Выдать с обоими ограничениями', 'Piešķirt ar abiem ierobežojumiem'),
          says: x('Atlas searches, and reserves only when both limits hold.', 'Atlas ищет номера, а бронирует только при соблюдении обоих ограничений.', 'Atlas meklē numurus, bet rezervē tikai tad, ja ir spēkā abi ierobežojumi.'),
        },
        deny: { text: t.refuse, says: x('Atlas gets no rights at Hotel Linden.', 'Atlas не получает прав в Hotel Linden.', 'Atlas nesaņem tiesības Hotel Linden.') },
      },
    }),
    'policy-activation': () => ({
      title: x(`Activate version ${POLICY.draft} of ${POLICY.name}?`, `Активировать версию ${POLICY.draft} политики «${POLICY.name}»?`, `Aktivizēt politikas «${POLICY.name}» versiju ${POLICY.draft}?`),
      frame: { signed: true, user: STAFF.admin },
      lead: x(
        `Copying the dry run into a draft activated nothing: version ${POLICY.published} is still in force. Activation is its own approval, of the draft exactly as it stands now.`,
        `Копирование пробного прогона в черновик ничего не активировало: по-прежнему действует версия ${POLICY.published}. Активация — отдельное одобрение черновика в точности в его нынешнем виде.`,
        `Izmēģinājuma kopēšana melnrakstā neko neaktivizēja: joprojām ir spēkā versija ${POLICY.published}. Aktivizēšana ir atsevišķs apstiprinājums melnrakstam tieši tādam, kāds tas ir tagad.`,
      ),
      marks: [
        [x('In force', 'Действует', 'Spēkā'), ring(x(`Version ${POLICY.published}`, `Версия ${POLICY.published}`, `Versija ${POLICY.published}`), 'lit')],
        [x('Draft', 'Черновик', 'Melnraksts'), ring(x(`Version ${POLICY.draft}, not active`, `Версия ${POLICY.draft}, не активна`, `Versija ${POLICY.draft}, nav aktīva`), 'open')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('What the dry run showed', 'Что показал пробный прогон', 'Ko parādīja izmēģinājums'), x(`${REPLAY.toConsent + REPLAY.toReview} of ${REPLAY.total} synthetic requests would be decided differently`, `${REPLAY.toConsent + REPLAY.toReview} из ${REPLAY.total} синтетических запросов получили бы иное решение`, `${REPLAY.toConsent + REPLAY.toReview} no ${REPLAY.total} sintētiskajiem pieprasījumiem saņemtu citu lēmumu`)],
            [x('Covered by the dry run', 'Охвачено прогоном', 'Izmēģinājuma aptvērums'), x(`${REPLAY.covered} of ${REPLAY.total}; ${REPLAY.noFacts} had no facts to decide on`, `${REPLAY.covered} из ${REPLAY.total}; для ${REPLAY.noFacts} не было фактов`, `${REPLAY.covered} no ${REPLAY.total}; ${REPLAY.noFacts} pieprasījumiem nebija faktu`)],
            [x('What you approve', 'Что вы одобряете', 'Ko jūs apstiprināt'), x(`Revision ${POLICY.draft} as it is now. If the draft changes, this approval no longer applies.`, `Версию ${POLICY.draft} в её нынешнем виде. Если черновик изменится, это одобрение перестаёт действовать.`, `Versiju ${POLICY.draft} tādu, kāda tā ir tagad. Ja melnraksts mainās, šis apstiprinājums vairs nav spēkā.`)],
            [x('After your approval', 'После вашего одобрения', 'Pēc jūsu apstiprinājuma'), x('A second person confirms before it comes into force', 'Второй человек подтверждает до вступления в силу', 'Otrs cilvēks apstiprina pirms stāšanās spēkā')],
          ],
        },
      ],
      acts: {
        approve: { text: x(`Go to publishing version ${POLICY.draft}`, `Перейти к публикации версии ${POLICY.draft}`, `Pāriet pie versijas ${POLICY.draft} publicēšanas`), kind: 'primary' },
        back: { text: x('Back to the dry-run report', 'Назад к отчёту о прогоне', 'Atpakaļ pie izmēģinājuma pārskata'), kind: 'quiet' },
      },
    }),
    narrow: () => ({
      title: x('Quay Forum asks for three rights', 'Quay Forum просит три права', 'Quay Forum prasa trīs tiesības'),
      frame: forum,
      lead: x(
        'If you agree, Atlas reads threads and prepares drafts as member-42. It asked to publish too; that is not granted here.',
        'Если вы согласитесь, Atlas будет читать темы и готовить черновики как member-42. Он просил и публикацию; здесь она не выдаётся.',
        'Ja piekrītat, Atlas lasīs tēmas un sagatavos melnrakstus kā member-42. Tas prasīja arī publicēšanu; šeit tā netiek piešķirta.',
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('What changes if you agree', 'Что изменится, если вы согласитесь', 'Kas mainīsies, ja piekritīsiet'),
          items: [
            { name: t.read, said: t.revoked },
            { name: t.draft, said: t.revoked },
            { name: t.publish, said: x('Asked, not granted: each post needs you', 'Запрошено, не выдаётся: каждая запись требует вас', 'Prasīts, netiek piešķirts: katram ierakstam vajadzīgs jūs'), refused: true },
          ],
        },
        {
          kind: 'choices',
          items: [
            { link: w.link('grant-selected', x('Grant read and draft', 'Выдать чтение и черновики', 'Piešķirt lasīšanu un melnrakstus'), 'primary'), says: x('Atlas can read and draft until you revoke it.', 'Atlas сможет читать и готовить черновики, пока вы не отзовёте.', 'Atlas varēs lasīt un sagatavot melnrakstus, līdz atsauksiet.') },
            { link: w.link('deny', t.refuse), says: x('Atlas gets nothing at Quay Forum.', 'Atlas не получает на Quay Forum ничего.', 'Atlas Quay Forum nesaņem neko.') },
          ],
        },
        { kind: 'head', text: x('Details', 'Подробности', 'Sīkāka informācija') },
        disclosed(SITES.forum.name, SITES.forum.link),
        {
          kind: 'facts',
          rows: [
            [x('Request', 'Запрос', 'Pieprasījums'), mono('req_3h8k2m5w')],
            [x('Scopes as the service names them', 'Права в записи сервиса', 'Tiesības pakalpojuma pierakstā'), mono('forum.read forum.draft forum.publish')],
            [x('Expires', 'Истекает', 'Beidzas'), day('14:40')],
          ],
        },
      ],
    }),
    denied: () => ({
      title: x('You refused', 'Вы отказали', 'Jūs atteicāt'),
      frame: { signed: true },
      lead: refused,
      marks: [
        [x('Your answer', 'Ваш ответ', 'Jūsu atbilde'), ring(x('Refused', 'Отказано', 'Atteikts'), 'over', day('14:10'))],
        [x('Sent to the agent', 'Отправлено агенту', 'Nosūtīts aģentam'), ring(x('Final answer', 'Окончательный ответ', 'Galīga atbilde'), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Still works', 'Продолжает работать', 'Joprojām darbojas'), x('Everything you agreed to before this request, and your own account at the service', 'Всё, на что вы согласились до этого запроса, и ваш собственный аккаунт в сервисе', 'Viss, kam piekritāt pirms šī pieprasījuma, un jūsu paša konts pakalpojumā')],
            [x('Does not work', 'Не работает', 'Nedarbojas'), x('What this request asked for. The service refuses it before any write.', 'То, о чём просил этот запрос. Сервис отказывает до любой записи.', 'Tas, ko prasīja šis pieprasījums. Pakalpojums atsaka pirms jebkādas rakstīšanas.')],
            [x('The service was told', 'Сервису сообщено', 'Pakalpojumam paziņots'), x('"Refused by the owner", and no reason', '«Отказано владельцем», без причины', '«Īpašnieks atteica», bez iemesla')],
            [x('To change your mind', 'Чтобы передумать', 'Lai pārdomātu'), x('The agent must ask again. A refusal is not turned into consent later.', 'Агент должен запросить снова. Отказ позже не превращается в согласие.', 'Aģentam jāprasa vēlreiz. Atteikums vēlāk nekļūst par piekrišanu.')],
          ],
        },
      ],
      acts: { connections: { text: t.connections, kind: 'quiet' } },
    }),
    expired: () => ({
      title: x('The request expired', 'Запрос истёк', 'Pieprasījums ir beidzies'),
      frame: forum,
      lead: x(
        'Nobody decided on the request of Quay Forum before 14:40 EET, so it ended by itself. Nothing was granted and nothing was disclosed.',
        'По запросу Quay Forum никто не принял решения до 14:40 EET, поэтому он завершился сам. Ничего не выдано и ничего не раскрыто.',
        'Par Quay Forum pieprasījumu neviens nelēma līdz 14:40 EET, tāpēc tas beidzās pats. Nekas nav piešķirts, un nekas nav atklāts.',
      ),
      marks: [
        [x('Request', 'Запрос', 'Pieprasījums'), ring(x('Expired', 'Истёк', 'Beidzies'), 'over', day('14:40'))],
        [x('Granted', 'Выдано', 'Piešķirts'), ring(t.nothing, 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Atlas was told', 'Atlas сообщено', 'Atlas paziņots'), x('"Expired": a final answer, not a refusal by you', '«Истёк»: окончательный ответ, а не ваш отказ', '«Beidzies»: galīga atbilde, nevis jūsu atteikums')],
            [x('To decide after all', 'Чтобы всё же решить', 'Lai tomēr lemtu'), x('Atlas signs in at Quay Forum again and a new request reaches you', 'Atlas снова входит на Quay Forum, и к вам приходит новый запрос', 'Atlas vēlreiz pierakstās Quay Forum, un pie jums nonāk jauns pieprasījums')],
          ],
        },
      ],
      acts: { connections: { text: t.connections, kind: 'quiet' } },
    }),
    review: () => ({
      title: x('Atlas asks for a standing grant', 'Atlas просит постоянное поручение', 'Atlas prasa pastāvīgu pilnvarojumu'),
      frame: air,
      lead: x(
        `Atlas asks to book flights at ${airline.name} without asking you each time, up to ${asked} in total. This is not a sign-in and not one booking.`,
        `Atlas просит право бронировать рейсы в ${airline.name}, не спрашивая вас каждый раз, всего до ${asked}. Это не вход и не одна бронь.`,
        `Atlas prasa tiesības rezervēt lidojumus pie ${airline.name}, katru reizi jums nejautājot, kopā līdz ${asked}. Tā nav pierakstīšanās un nav viena rezervācija.`,
      ),
      top: [flow(0)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Who asks', 'Кто просит', 'Kas prasa'), [agent.name, { text: '', note: x('your agent, instance Laptop', 'ваш агент, экземпляр «Ноутбук»', 'jūsu aģents, eksemplārs «Klēpjdators»') }]],
            [x('Publisher', 'Издатель', 'Izdevējs'), [agent.publisher, ring(x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), 'held')]],
            [x('Version', 'Версия', 'Versija'), [agent.version, ring(x('Not verified', 'Не проверена', 'Nav pārbaudīta'), 'open')]],
            [x('What it asks', 'Что просит', 'Ko prasa'), x(`To book flights for you at ${airline.name}, up to ${asked} in total`, `Бронировать для вас рейсы в ${airline.name}, всего до ${asked}`, `Rezervēt jums lidojumus pie ${airline.name}, kopā līdz ${asked}`)],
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
          cancel: w.link('deny', t.refuse, 'quiet'),
          fields: [
            { name: 'recipient', label: x('Recipient', 'Получатель', 'Saņēmējs'), readonly: true, value: `${airline.name}, ${airline.domain}`, hint: t.setByRequest },
            { name: 'action', label: x('Action', 'Действие', 'Darbība'), readonly: true, value: x('Book a flight', 'Забронировать рейс', 'Rezervēt lidojumu'), hint: t.setByRequest },
            { name: 'resource', label: x('For whom', 'Для кого', 'Kam'), readonly: true, value: x('One passenger: you', 'Один пассажир: вы', 'Viens pasažieris: jūs'), hint: t.setByRequest },
            { name: 'seats', label: x('Seats in one booking', 'Мест в одной брони', 'Vietas vienā rezervācijā'), value: '1', required: true },
            { name: 'currency', label: x('Currency', 'Валюта', 'Valūta'), readonly: true, value: 'EUR', hint: x(`Set by ${airline.name}`, `Задана ${airline.name}`, `Nosaka ${airline.name}`) },
            { name: 'each', label: x('One booking, up to', 'Одна бронь, до', 'Viena rezervācija, līdz'), value: '400.00', required: true, hint: x(`Asked: ${asked}`, `Запрошено: ${asked}`, `Prasīts: ${asked}`) },
            { name: 'total', label: x('All bookings together, up to', 'Все брони вместе, до', 'Visas rezervācijas kopā, līdz'), value: '400.00', required: true, hint: x(`Until the grant ends. Asked: ${asked}`, `До конца поручения. Запрошено: ${asked}`, `Līdz pilnvarojuma beigām. Prasīts: ${asked}`) },
            { name: 'count', label: x('Number of bookings', 'Число броней', 'Rezervāciju skaits'), value: '2', required: true, hint: x('Asked: 2', 'Запрошено: 2', 'Prasīts: 2') },
            {
              name: 'until',
              label: x('Ends', 'Заканчивается', 'Beidzas'),
              options: [['7d', until], ['1d', day('14:10', 30)]],
              value: '7d',
              hint: x('Asked: 7 days', 'Запрошено: 7 дней', 'Prasīts: 7 dienas'),
            },
            { name: 'env', label: t.environment, readonly: true, value: t.test, hint: x('A grant never passes from Test to Live', 'Поручение никогда не переходит из тестовой среды в рабочую', 'Pilnvarojums nekad nepāriet no testa vides uz darba vidi') },
            { name: 'audience', label: x('Valid at', 'Действует в', 'Derīgs pakalpojumā'), readonly: true, code: true, value: airline.domain, hint: x('No other service accepts it', 'Ни один другой сервис его не принимает', 'Neviens cits pakalpojums to nepieņem') },
            {
              name: 'passing',
              label: t.passing,
              options: [['off', t.off], ['narrow', x('Allowed, narrower only', 'Разрешена, только с сужением', 'Atļauta, tikai sašaurinot')]],
              value: 'off',
              hint: x('Off unless you turn it on: Atlas cannot hand this grant to a helper', 'Выключена, пока вы не включите: Atlas не может передать это поручение помощнику', 'Izslēgta, līdz ieslēdzat: Atlas nevar nodot šo pilnvarojumu palīgam'),
            },
          ],
        },
      ],
      events: { 'policy-narrowed': x(`The policy of ${ORG.name} allows less than was asked`, `Политика ${ORG.name} разрешает меньше запрошенного`, `${ORG.name} politika atļauj mazāk, nekā prasīts`) },
    }),
    'policy-narrowed': () => ({
      title: x(`The policy of ${ORG.name} lowered the amount`, `Политика ${ORG.name} уменьшила сумму`, `${ORG.name} politika samazināja summu`),
      frame: air,
      lead: x(
        `Atlas asked for ${asked}. The policy of your organization allows a standing grant of ${limit} at most, so ${limit} is what you can grant.`,
        `Atlas запросил ${asked}. Политика вашей организации разрешает постоянное поручение не более чем на ${limit}, поэтому выдать можно ${limit}.`,
        `Atlas prasīja ${asked}. Jūsu organizācijas politika atļauj pastāvīgu pilnvarojumu ne vairāk kā ${limit} apmērā, tāpēc piešķirt varat ${limit}.`,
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
      title: x(`Grant Atlas up to ${limit} at ${airline.name}?`, `Выдать Atlas до ${limit} в ${airline.name}?`, `Piešķirt Atlas līdz ${limit} pie ${airline.name}?`),
      frame: air,
      top: [flow(2)],
      blocks: [
        { kind: 'facts', rows: summary() },
        {
          kind: 'choices',
          items: [
            { link: w.link('grant', x('Grant', 'Выдать', 'Piešķirt'), 'primary'), says: x(`Atlas books flights inside these limits without asking you, until ${until}.`, `Atlas бронирует рейсы в этих пределах, не спрашивая вас, до ${until}.`, `Atlas rezervē lidojumus šajās robežās, jums nejautājot, līdz ${until}.`) },
            { link: w.link('back', x('Change the limits', 'Изменить лимиты', 'Mainīt limitus')), says: x('Nothing is granted yet.', 'Пока ничего не выдано.', 'Pagaidām nekas nav piešķirts.') },
            { link: w.link('deny', t.refuse), says: x('Atlas keeps asking you about each booking.', 'Atlas продолжает спрашивать вас о каждой брони.', 'Atlas turpina jautāt jums par katru rezervāciju.') },
          ],
        },
      ],
    }),
    granted: () => ({
      title: x('The grant is in force', 'Поручение действует', 'Pilnvarojums ir spēkā'),
      frame: air,
      lead: x(
        `Atlas can book flights at ${airline.name} up to ${limit} in total, until ${until}. You can pause or revoke the grant at any moment.`,
        `Atlas может бронировать рейсы в ${airline.name} всего до ${limit}, до ${until}. Поручение можно приостановить или отозвать в любой момент.`,
        `Atlas var rezervēt lidojumus pie ${airline.name} kopā līdz ${limit}, līdz ${until}. Pilnvarojumu var apturēt vai atsaukt jebkurā brīdī.`,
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
  const { x, eur, day, t, until } = kit(locale);
  const limit = eur(airline.limit);
  const left = eur(LEFT);
  const org: Frame = { org: ORG.name, env: 'live', user: STAFF.admin };
  const air = x(`Flights at ${airline.name}`, `Рейсы в ${airline.name}`, `Lidojumi pie ${airline.name}`);

  // K03: one right, three values side by side. Each value carries its source and its age, so a narrow screen repeats them with the value.
  type Value = 'yes' | 'no' | 'unknown' | 'person';
  const mine = x('your decision of 3 Nov 2026', 'ваше решение от 3 ноября 2026', 'jūsu lēmums, 2026. gada 3. novembris');
  const fresh = x('Quay Forum, read 14:08 EET, 2 minutes ago', 'Quay Forum, прочитано в 14:08 EET, 2 минуты назад', 'Quay Forum, nolasīts 14:08 EET, pirms 2 minūtēm');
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
  const three = (caption: string, who: string, rows: [string, Cell, Cell, Cell][], giver = x('You granted', 'Вы выдали', 'Jūs piešķīrāt')): Block => ({
    kind: 'table',
    caption,
    head: [t.right, giver, x('Quay Forum allows now', 'Quay Forum разрешает сейчас', 'Quay Forum pašlaik atļauj'), x(`${who} can do now`, `${who} может сейчас`, `${who} pašlaik var`)],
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
  const role = x('The forum gave member-42 the role "Author" at 13:50 EET.', 'Форум выдал member-42 роль «Автор» в 13:50 EET.', 'Forums plkst. 13:50 EET piešķīra member-42 lomu «Autors».');
  const acts = {
    refresh: (kind: Link['kind'] = 'quiet') => ({ text: x('Read the forum again', 'Перечитать форум', 'Nolasīt forumu vēlreiz'), kind }),
    review: (kind: Link['kind'] = 'quiet') => ({ text: x('Ask Quay Forum to review the role', 'Попросить Quay Forum проверить роль', 'Lūgt Quay Forum pārskatīt lomu'), kind }),
    narrow: (kind: Link['kind'] = 'quiet') => ({ text: x('Narrow my grant to reading', 'Сузить моё поручение до чтения', 'Sašaurināt manu pilnvarojumu līdz lasīšanai'), kind }),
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
      { time: day('10:15', 24), who: agent.name, what: x(`Booked a flight for ${eur(SPENT)}.`, `Забронировал рейс за ${eur(SPENT)}.`, `Rezervēja lidojumu par ${eur(SPENT)}.`) },
      { time: day('14:10', 22), who: PEOPLE.owner, what: x(`Granted it: up to ${limit}, 14 days.`, `Выдал поручение: до ${limit}, 14 дней.`, `Piešķīra pilnvarojumu: līdz ${limit}, 14 dienas.`) },
    ],
  });
  const revoke = { text: t.revoke, kind: 'ink' as const };
  const branch = (text: string): Block => ({ kind: 'text', sim: true, text });

  // Courier of the organization at Quay Forum.
  const courier = x('Courier at Quay Forum', 'Courier на Quay Forum', 'Courier Quay Forum');
  const scope = (): Rows => [
    [t.agent, [COURIER.name, { text: '', note: x(`owned by ${ORG.name}`, `принадлежит ${ORG.name}`, `pieder ${ORG.name}`) }]],
    [x('Known at Quay Forum as', 'На Quay Forum известен как', 'Quay Forum pazīst kā'), mono(COURIER.subject)],
    [x('Project', 'Проект', 'Projekts'), x('Section Announcements, and no other section', 'Раздел Announcements и никакой другой', 'Sadaļa Announcements un neviena cita')],
    [t.environment, [t.live, { text: '', note: x('a grant made in Test does not apply here', 'поручение из тестовой среды здесь не действует', 'testa vidē izdots pilnvarojums šeit nav spēkā') }]],
  ];

  const states: Record<string, () => AppSpec> = {
    'mail-read-only': () => ({
      title: x('Courier reads the mailbox and cannot send', 'Courier читает почтовый ящик и не может отправлять', 'Courier lasa pastkasti un nevar sūtīt'),
      crumb: COURIER.name,
      frame: org,
      lead: x(
        `Courier may read the mailbox announcements@${ORG.domain}. Sending was not granted, so a send is refused before anything is written or leaves.`,
        `Courier может читать почтовый ящик announcements@${ORG.domain}. Отправка не выдана, поэтому попытка отправить отклоняется до любой записи и до ухода письма.`,
        `Courier drīkst lasīt pastkasti announcements@${ORG.domain}. Sūtīšana nav piešķirta, tāpēc sūtīšanas mēģinājums tiek noraidīts, pirms kaut kas tiek ierakstīts vai nosūtīts.`,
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
            [x('The last refused send', 'Последняя отклонённая отправка', 'Pēdējā noraidītā sūtīšana'), [day('11:20'), x('nothing was saved as a draft and nothing left the mailbox', 'ничего не сохранено в черновики, ничего не ушло из ящика', 'nekas nav saglabāts melnrakstos, nekas nav izsūtīts')]],
            [x('Courier was told', 'Courier сообщено', 'Courier paziņots'), x('"The right to send is not granted"', '«Право отправки не выдано»', '«Sūtīšanas tiesības nav piešķirtas»')],
            [t.environment, t.live],
            [t.widen, t.widenSaid],
          ],
        },
      ],
      acts: { project: { text: x('Open the grant at Quay Forum', 'Открыть поручение на Quay Forum', 'Atvērt pilnvarojumu Quay Forum'), kind: 'quiet' } },
    }),
    'draft-no-publish': () => ({
      title: x('Atlas drafts and cannot publish', 'Atlas готовит черновики и не может публиковать', 'Atlas sagatavo melnrakstus un nevar publicēt'),
      crumb: crumbForum,
      lead: x(
        'At Quay Forum Atlas reads threads and prepares drafts as member-42. Publishing was asked and not granted: the forum refuses it before a post exists.',
        'На Quay Forum Atlas читает темы и готовит черновики как member-42. Публикация была запрошена и не выдана: форум отказывает до появления записи.',
        'Quay Forum Atlas lasa tēmas un sagatavo melnrakstus kā member-42. Publicēšana tika prasīta un nav piešķirta: forums atsaka, pirms ieraksts rodas.',
      ),
      blocks: [
        {
          kind: 'rights',
          label: x('Rights at Quay Forum', 'Права на Quay Forum', 'Tiesības Quay Forum'),
          items: [
            { name: t.read, said: t.revoked },
            { name: t.draft, said: t.revoked },
            { name: t.publish, said: x('Not granted: each post needs your approval', 'Не выдано: каждая запись требует вашего одобрения', 'Nav piešķirts: katram ierakstam vajadzīgs jūsu apstiprinājums'), refused: true },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Decided', 'Решено', 'Izlemts'), [PEOPLE.owner, x('3 Nov 2026', '3 ноября 2026', '2026. gada 3. novembrī')]],
            [x('The last draft', 'Последний черновик', 'Pēdējais melnraksts'), day('11:42')],
            [x('Attempts to publish', 'Попытки публикации', 'Publicēšanas mēģinājumi'), x('None', 'Нет', 'Nav')],
            [t.widen, t.widenSaid],
          ],
        },
      ],
      acts: {
        compare: { text: x('Compare with what the forum allows', 'Сравнить с тем, что разрешает форум', 'Salīdzināt ar to, ko atļauj forums'), kind: 'primary' },
        connections: { text: t.connections, kind: 'quiet' },
      },
    }),
    'hotel-limits': () => ({
      title: x('The limit holds, the cancellation does not', 'Лимит соблюдён, условие отмены — нет', 'Limits ir spēkā, atcelšanas nosacījums nav'),
      crumb: x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas Hotel Linden'),
      lead: x(
        `Hotel Linden still offers the room for ${eur(29900)}, inside your limit of ${eur(HOTEL_LIMIT)}. Free cancellation is gone, so Atlas may not reserve on its own: the booking waits for you.`,
        `Hotel Linden по-прежнему предлагает номер за ${eur(29900)}, в пределах вашего лимита ${eur(HOTEL_LIMIT)}. Бесплатной отмены больше нет, поэтому сам Atlas бронировать не вправе: бронь ждёт вас.`,
        `Hotel Linden joprojām piedāvā numuru par ${eur(29900)}, jūsu limita ${eur(HOTEL_LIMIT)} robežās. Bezmaksas atcelšanas vairs nav, tāpēc Atlas pats rezervēt nedrīkst: rezervācija gaida jūs.`,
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
            { cells: [x(`${eur(30100)}, with free cancellation`, `${eur(30100)}, с бесплатной отменой`, `${eur(30100)}, ar bezmaksas atcelšanu`), ring(x('Fails', 'Не соблюдено', 'Nav spēkā'), 'alert'), ring(x('Holds', 'Соблюдено', 'Ir spēkā'), 'held'), ring(x('Blocked on its own', 'Заблокирована сама по себе', 'Bloķēta pati par sevi'), 'alert')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Rule of the grant', 'Правило поручения', 'Pilnvarojuma noteikums'), x('Both limits must hold. One that holds does not make up for one that fails.', 'Должны соблюдаться оба ограничения. Соблюдённое не компенсирует нарушенное.', 'Jābūt spēkā abiem ierobežojumiem. Viens izpildītais neaizstāj neizpildīto.')],
            [x('Charged or held so far', 'Списано или удержано', 'Līdz šim iekasēts vai rezervēts'), t.nothing],
            [t.term, x('Until 31 Jan 2027', 'До 31 января 2027', 'Līdz 2027. gada 31. janvārim')],
          ],
        },
      ],
      acts: {
        'review-terms': { text: x(`Decide on the offer of ${eur(29900)}`, `Решить по предложению за ${eur(29900)}`, `Lemt par piedāvājumu ${eur(29900)}`), kind: 'primary' },
        review: { text: x('See how a changed price is decided', 'Посмотреть, как решается изменение цены', 'Skatīt, kā lemj par mainītu cenu'), kind: 'quiet' },
      },
    }),
    'project-scope': () => ({
      title: x('Courier works in one section, in Live', 'Courier работает в одном разделе, в рабочей среде', 'Courier strādā vienā sadaļā, darba vidē'),
      crumb: courier,
      frame: org,
      lead: x(
        `The grant of ${ORG.name} covers the section Announcements of Quay Forum in the Live environment. In any other section and in Test, Courier has nothing.`,
        `Поручение ${ORG.name} охватывает раздел Announcements на Quay Forum в рабочей среде. В любом другом разделе и в тестовой среде у Courier нет ничего.`,
        `${ORG.name} pilnvarojums aptver Quay Forum sadaļu Announcements darba vidē. Jebkurā citā sadaļā un testa vidē Courier nav nekā.`,
      ),
      blocks: [
        { kind: 'facts', rows: scope() },
        {
          kind: 'table',
          caption: x('2 roles of Courier in the section', '2 роли Courier в разделе', '2 Courier lomas sadaļā'),
          head: [x('Role', 'Роль', 'Loma'), x('Allows', 'Разрешает', 'Atļauj'), x('Outside Announcements', 'За пределами Announcements', 'Ārpus Announcements'), x('Decided by', 'Кто решил', 'Kas lēma')],
          rows: [
            { cells: [x('Archive reader', 'Читатель архива', 'Arhīva lasītājs'), x('Read the archive', 'Читать архив', 'Lasīt arhīvu'), ring(x('Refused', 'Отказ', 'Atteikts'), 'over'), PEOPLE.curator] },
            { cells: [x('Draft writer', 'Автор черновиков', 'Melnrakstu autors'), x('Write drafts', 'Писать черновики', 'Rakstīt melnrakstus'), ring(x('Refused', 'Отказ', 'Atteikts'), 'over'), [PEOPLE.curator, { text: '', note: x(`and ${PEOPLE.owner}, as the second person`, `и ${PEOPLE.owner}, как второй человек`, `un ${PEOPLE.owner} kā otrs cilvēks`) }]] },
          ],
        },
      ],
      acts: {
        mail: { text: x('The mailbox grant of Courier', 'Поручение Courier на почтовый ящик', 'Courier pastkastes pilnvarojums'), kind: 'quiet' },
        roles: { text: x('Who may decide in the organization', 'Кто может решать в организации', 'Kas organizācijā drīkst lemt'), kind: 'quiet' },
        agents: { text: x('Agents of the organization', 'Агенты организации', 'Organizācijas aģenti'), kind: 'plain' },
      },
      events: { 'curator-left': x('The account of the curator of Courier was deactivated', 'Учётная запись куратора Courier отключена', 'Courier kuratora konts ir deaktivizēts') },
    }),
    aligned: () => ({
      title: x('The three values agree', 'Три значения совпадают', 'Trīs vērtības sakrīt'),
      crumb: crumbForum,
      lead: x(
        'What you granted, what Quay Forum allows and what Atlas can do are the same for every right.',
        'То, что вы выдали, то, что разрешает Quay Forum, и то, что может Atlas, совпадают по каждому праву.',
        'Tas, ko jūs piešķīrāt, ko atļauj Quay Forum un ko var Atlas, sakrīt katrām tiesībām.',
      ),
      marks: stateOf(ring(x('Aligned', 'Совпадает', 'Sakrīt'), 'held'), x('14:08 EET, 2 minutes ago', '14:08 EET, 2 минуты назад', '14:08 EET, pirms 2 minūtēm')),
      blocks: [forum('yes', 'person'), rule()],
      acts: { refresh: acts.refresh(), connections: { text: t.connections, kind: 'plain' } },
      events: {
        'site-broader': x('The forum gave member-42 a role that may publish', 'Форум выдал member-42 роль с правом публикации', 'Forums piešķīra member-42 lomu ar publicēšanas tiesībām'),
        'site-narrower': x('The forum took the draft right from member-42', 'Форум забрал у member-42 право на черновики', 'Forums atņēma member-42 melnrakstu tiesības'),
        aged: x('15 minutes passed and the forum was not read again', 'Прошло 15 минут, форум не перечитан', 'Pagāja 15 minūtes, un forums nav nolasīts vēlreiz'),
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
      marks: stateOf(ring(x('The site allows more', 'Сайт разрешает больше', 'Vietne atļauj vairāk'), 'open'), x('14:08 EET, 2 minutes ago', '14:08 EET, 2 минуты назад', '14:08 EET, pirms 2 minūtēm')),
      blocks: [forum('yes', 'yes'), rule()],
      acts: { 'request-review': acts.review('primary'), narrow: acts.narrow() },
    }),
    'site-narrower': () => ({
      title: x('Quay Forum allows less than you granted', 'Quay Forum разрешает меньше, чем вы выдали', 'Quay Forum atļauj mazāk, nekā jūs piešķīrāt'),
      crumb: crumbForum,
      lead: x(
        'The forum took the draft right from member-42 at 13:50 EET. The narrower value applies at once: Atlas can only read, though your grant still says read and draft.',
        'Форум забрал у member-42 право на черновики в 13:50 EET. Более узкое значение действует сразу: Atlas может только читать, хотя в вашем поручении по-прежнему чтение и черновики.',
        'Forums plkst. 13:50 EET atņēma member-42 melnrakstu tiesības. Šaurākā vērtība ir spēkā uzreiz: Atlas var tikai lasīt, lai gan jūsu pilnvarojumā joprojām ir lasīšana un melnraksti.',
      ),
      marks: stateOf(ring(x('The site allows less', 'Сайт разрешает меньше', 'Vietne atļauj mazāk'), 'open'), x('14:08 EET, 2 minutes ago', '14:08 EET, 2 минуты назад', '14:08 EET, pirms 2 minūtēm')),
      blocks: [forum('no', 'person'), rule()],
      acts: { 'request-review': acts.review('primary'), refresh: acts.refresh() },
    }),
    diverged: () => ({
      title: x('Your grant and Quay Forum disagree', 'Ваше поручение и Quay Forum расходятся', 'Jūsu pilnvarojums un Quay Forum atšķiras'),
      crumb: crumbForum,
      lead: x(
        'You granted reading and drafts. The forum now allows reading and publishing. Only what both allow is in effect: reading.',
        'Вы выдали чтение и черновики. Форум теперь разрешает чтение и публикацию. Действует только то, что разрешают обе стороны: чтение.',
        'Jūs piešķīrāt lasīšanu un melnrakstus. Forums tagad atļauj lasīšanu un publicēšanu. Spēkā ir tikai tas, ko atļauj abi: lasīšana.',
      ),
      marks: stateOf(ring(x('Diverged', 'Расхождение', 'Atšķiras'), 'alert'), x('14:08 EET, 2 minutes ago', '14:08 EET, 2 минуты назад', '14:08 EET, pirms 2 minūtēm')),
      blocks: [forum('no', 'yes'), rule()],
      acts: { narrow: acts.narrow('primary'), 'request-review': acts.review(), revoke: { text: x('Stop access', 'Остановить доступ', 'Apturēt piekļuvi'), kind: 'ink' } },
    }),
    orphaned: () => ({
      title: x('Courier has no curator', 'У Courier нет куратора', 'Courier nav kuratora'),
      crumb: courier,
      frame: org,
      lead: x(
        'The account of its curator was deactivated on 29 Dec 2026 at 13:23 EET. Until someone accepts Courier, it keeps reading and every right that writes is suspended.',
        'Учётная запись его куратора отключена 29 декабря 2026 в 13:23 EET. Пока кто-нибудь не примет Courier, он продолжает читать, а все права на запись приостановлены.',
        'Tā kuratora konts tika deaktivizēts 2026. gada 29. decembrī plkst. 13:23 EET. Kamēr kāds nepieņem Courier, tas turpina lasīt, un visas rakstīšanas tiesības ir apturētas.',
      ),
      marks: [
        [t.state, ring(x('No curator', 'Нет куратора', 'Nav kuratora'), 'alert')],
        [x('Since', 'С', 'Kopš'), day('13:23')],
      ],
      blocks: [
        three(
          x('2 rights of Courier at Quay Forum, three values each', '2 права Courier на Quay Forum, по три значения', '2 Courier tiesības Quay Forum, katrai trīs vērtības'),
          COURIER.name,
          [
            [x('Read the archive', 'Читать архив', 'Lasīt arhīvu'), mineOf(true, x('decision of the organization', 'решение организации', 'organizācijas lēmums')), there('yes'), can(both)],
            [x('Write drafts in Announcements', 'Писать черновики в Announcements', 'Rakstīt melnrakstus sadaļā Announcements'), mineOf(true, x('decision of the organization', 'решение организации', 'organizācijas lēmums')), there('yes'), ring(x('Suspended', 'Приостановлено', 'Apturēts'), 'alert', x('no curator answers for it', 'за него не отвечает куратор', 'par to neatbild kurators'))],
          ],
          x(`${ORG.name} granted`, `${ORG.name} выдал`, `${ORG.name} piešķīra`),
        ),
        {
          kind: 'facts',
          rows: [
            [x('To lift the suspension', 'Чтобы снять приостановку', 'Lai atceltu apturēšanu'), x('A new curator accepts Courier, then two different people approve the right to write', 'Новый куратор принимает Courier, затем два разных человека одобряют право записи', 'Jauns kurators pieņem Courier, pēc tam divi dažādi cilvēki apstiprina rakstīšanas tiesības')],
            [x('Nobody inherits the rights', 'Права никто не наследует', 'Tiesības neviens nemanto'), x('The former curator and their manager decide nothing here', 'Прежний куратор и его руководитель здесь ничего не решают', 'Bijušais kurators un viņa vadītājs šeit neko nelemj')],
          ],
        },
      ],
      acts: {
        open: { text: x('Assign a curator', 'Назначить куратора', 'Iecelt kuratoru'), kind: 'primary' },
        restore: { text: x('The request to restore writing', 'Запрос на возврат права записи', 'Pieprasījums atjaunot rakstīšanu'), kind: 'quiet' },
        grant: { text: x('The grant of Courier', 'Поручение Courier', 'Courier pilnvarojums'), kind: 'plain' },
      },
    }),
    unknown: () => ({
      title: x('What Quay Forum allows is not known', 'Что разрешает Quay Forum, неизвестно', 'Ko atļauj Quay Forum, nav zināms'),
      crumb: crumbForum,
      lead: x(
        'Quay Forum did not answer the check at 14:08 EET. Its column says "Not known" and not the last answer; a draft waits until the forum answers.',
        'Quay Forum не ответил на сверку в 14:08 EET. В его столбце указано «Неизвестно», а не прошлый ответ; черновик ждёт, пока форум не ответит.',
        'Quay Forum neatbildēja uz pārbaudi plkst. 14:08 EET. Tā slejā rakstīts «Nav zināms», nevis iepriekšējā atbilde; melnraksts gaida, līdz forums atbild.',
      ),
      marks: stateOf(ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open'), x('No answer at 14:08 EET; the last answer was at 13:23 EET', 'В 14:08 EET ответа нет; последний ответ был в 13:23 EET', '14:08 EET atbildes nav; pēdējā atbilde bija 13:23 EET')),
      blocks: [
        three(caption, agent.name, [
          [t.read, mineOf(true), there('unknown', x('no answer at 14:08 EET', 'нет ответа в 14:08 EET', 'nav atbildes 14:08 EET')), ring(x('Not known', 'Неизвестно', 'Nav zināms'), 'open', x('the forum itself decides each read', 'каждое чтение решает сам форум', 'par katru lasīšanu lemj pats forums'))],
          [t.draft, mineOf(true), there('unknown', x('no answer at 14:08 EET', 'нет ответа в 14:08 EET', 'nav atbildes 14:08 EET')), waits(x('a write needs a fresh answer', 'для записи нужен свежий ответ', 'rakstīšanai vajadzīga svaiga atbilde'))],
          [t.publish, mineOf(false), there('unknown', x('no answer at 14:08 EET', 'нет ответа в 14:08 EET', 'nav atbildes 14:08 EET')), cannot(notYours)],
        ]),
        rule(),
      ],
      acts: { refresh: acts.refresh('primary'), back: { text: x('Back to connections', 'К подключениям', 'Atpakaļ pie savienojumiem'), kind: 'quiet' } },
    }),
    'access-stale': () => ({
      title: x('The answer of Quay Forum is 47 minutes old', 'Ответу Quay Forum 47 минут', 'Quay Forum atbilde ir 47 minūtes veca'),
      crumb: crumbForum,
      lead: x(
        'An answer is fresh for 15 minutes. Atlas keeps reading; before it writes a draft, a fresh answer is required, so the draft waits.',
        'Ответ считается свежим 15 минут. Atlas продолжает читать; перед записью черновика нужен свежий ответ, поэтому черновик ждёт.',
        'Atbilde ir svaiga 15 minūtes. Atlas turpina lasīt; pirms melnraksta ierakstīšanas vajadzīga svaiga atbilde, tāpēc melnraksts gaida.',
      ),
      marks: stateOf(ring(x('Not current', 'Не актуально', 'Nav aktuāls'), 'open'), x('13:23 EET, 47 minutes ago', '13:23 EET, 47 минут назад', '13:23 EET, pirms 47 minūtēm')),
      blocks: [
        three(caption, agent.name, [
          [t.read, mineOf(true), there('yes', old), can(both)],
          [t.draft, mineOf(true), there('yes', old), waits(x('a write needs a fresh answer', 'для записи нужен свежий ответ', 'rakstīšanai vajadzīga svaiga atbilde'))],
          [t.publish, mineOf(false), there('person', old), cannot(notYours)],
        ]),
        rule(),
      ],
      acts: { refresh: acts.refresh('primary') },
    }),
    refreshing: () => ({
      title: x('Reading what Quay Forum allows', 'Читаем, что разрешает Quay Forum', 'Nolasa, ko atļauj Quay Forum'),
      crumb: crumbForum,
      lead: x(
        'The table below is the last answer and stays in place while the new one is read. Nothing can be decided on it until the new answer is here.',
        'Таблица ниже — прошлый ответ; она остаётся на месте, пока читается новый. Решать по ней нельзя, пока не придёт новый ответ.',
        'Zemāk esošā tabula ir iepriekšējā atbilde, un tā paliek vietā, kamēr tiek nolasīta jaunā. Par to nevar lemt, līdz ir saņemta jaunā atbilde.',
      ),
      blocks: [{ kind: 'busy', text: x('Waiting for the answer of Quay Forum.', 'Ждём ответ Quay Forum.', 'Gaida Quay Forum atbildi.'), rows: 1 }, forum('yes', 'person', old)],
      events: {
        done: x('The forum answered: nothing changed', 'Форум ответил: ничего не изменилось', 'Forums atbildēja: nekas nav mainījies'),
        changed: x('The forum answered: the rights changed', 'Форум ответил: права изменились', 'Forums atbildēja: tiesības ir mainījušās'),
      },
    }),
    'changed-meanwhile': () => ({
      title: x('The rights changed while this page was open', 'Права изменились, пока страница была открыта', 'Tiesības mainījās, kamēr lapa bija atvērta'),
      crumb: crumbForum,
      lead: x(
        'Quay Forum changed the role of member-42 at 14:09 EET. Your decision was made on the earlier version, so it was refused and nothing was recorded. This is the new version.',
        'Quay Forum изменил роль member-42 в 14:09 EET. Ваше решение принималось по прежней версии, поэтому оно отклонено и ничего не записано. Ниже — новая версия.',
        'Quay Forum plkst. 14:09 EET mainīja member-42 lomu. Jūsu lēmums tika pieņemts par iepriekšējo versiju, tāpēc tas tika noraidīts un nekas nav ierakstīts. Šī ir jaunā versija.',
      ),
      marks: [
        [x('Your decision', 'Ваше решение', 'Jūsu lēmums'), ring(x('Refused: old version', 'Отклонено: старая версия', 'Noraidīts: veca versija'), 'over')],
        [x('Shown now', 'Показано сейчас', 'Tagad parādīts'), ring(x('Version of 14:09 EET', 'Версия от 14:09 EET', 'Versija, 14:09 EET'), 'held')],
      ],
      blocks: [forum('no', 'yes', x('Quay Forum, read 14:10 EET', 'Quay Forum, прочитано в 14:10 EET', 'Quay Forum, nolasīts 14:10 EET')), rule()],
      acts: { review: { text: x('Decide on the new version', 'Решить по новой версии', 'Lemt par jauno versiju'), kind: 'primary' } },
    }),
    'review-requested': () => ({
      title: x('A review was requested', 'Запрошена проверка', 'Pārskatīšana ir pieprasīta'),
      crumb: crumbForum,
      lead: x(
        'The administrator of Quay Forum was asked to look at the role of member-42. They can change the role at the forum; they cannot widen your grant, and neither can this report.',
        'Администратора Quay Forum попросили проверить роль member-42. Он может изменить роль на форуме; расширить ваше поручение не может ни он, ни это обращение.',
        'Quay Forum administratoram lūgts pārskatīt member-42 lomu. Viņš var mainīt lomu forumā; paplašināt jūsu pilnvarojumu nevar ne viņš, ne šis ziņojums.',
      ),
      marks: [
        [x('Review', 'Проверка', 'Pārskatīšana'), ring(x('Requested', 'Запрошена', 'Pieprasīta'), 'open', day('14:10'))],
        [x('In effect meanwhile', 'Пока действует', 'Pagaidām spēkā'), ring(x('Reading only', 'Только чтение', 'Tikai lasīšana'), 'lit')],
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
            [x('Decided by', 'Кто решил', 'Kas lēma'), [PEOPLE.owner, day('14:10')]],
            [x('Decision', 'Решение', 'Lēmums'), x('Drafts removed from the grant; reading stays', 'Черновики убраны из поручения; чтение остаётся', 'Melnraksti izņemti no pilnvarojuma; lasīšana paliek')],
            [x('Revision of the grant', 'Версия поручения', 'Pilnvarojuma versija'), x('4, after revision 3 of 3 Nov 2026', '4, после версии 3 от 3 ноября 2026', '4, pēc 3. versijas (2026. gada 3. novembris)')],
            [x('Check after the decision', 'Сверка после решения', 'Pārbaude pēc lēmuma'), [ring(x('In effect: reading', 'Действует: чтение', 'Spēkā: lasīšana'), 'held'), x('Quay Forum, read 14:11 EET', 'Quay Forum, прочитано в 14:11 EET', 'Quay Forum, nolasīts 14:11 EET')]],
            [x('The role at the forum', 'Роль на форуме', 'Loma forumā'), x('Still allows publishing. That stays without effect for Atlas.', 'По-прежнему разрешает публикацию. Для Atlas это остаётся без последствий.', 'Joprojām atļauj publicēšanu. Aģentam Atlas tas paliek bez sekām.')],
            [x('To give drafts back', 'Чтобы вернуть черновики', 'Lai atdotu melnrakstus'), t.widenSaid],
          ],
        },
      ],
      acts: {
        connections: { text: t.connections, kind: 'quiet' },
        activity: { text: x('Open the activity', 'Открыть историю действий', 'Atvērt darbību vēsturi'), kind: 'plain' },
      },
    }),
    'revoked-stored-only': () => ({
      title: x('Revoked; Hotel Linden has only stored the notice', 'Отозвано; Hotel Linden лишь сохранил уведомление', 'Atsaukts; Hotel Linden tikai saglabāja paziņojumu'),
      crumb: x('Atlas at Hotel Linden', 'Atlas в Hotel Linden', 'Atlas Hotel Linden'),
      lead: x(
        'You revoked Atlas at 12:00 EET and PactLatch refuses it since then. Hotel Linden acknowledged the notice and has not confirmed that it applied it, so access there is not marked as ended.',
        'Вы отозвали Atlas в 12:00 EET, и с этого момента PactLatch ему отказывает. Hotel Linden сообщил о получении уведомления, но не подтвердил, что применил его, поэтому доступ там не отмечен как прекращённый.',
        'Jūs atsaucāt Atlas plkst. 12:00 EET, un kopš tā brīža PactLatch tam atsaka. Hotel Linden apliecināja paziņojuma saņemšanu, bet nav apstiprinājis, ka to piemēroja, tāpēc piekļuve tur nav atzīmēta kā izbeigta.',
      ),
      marks: [
        [x('At PactLatch', 'В PactLatch', 'PactLatch pusē'), ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'held', '12:00 EET')],
        [x('At Hotel Linden', 'В Hotel Linden', 'Hotel Linden pusē'), ring(x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts'), 'open', x('not applied, not verified', 'не применено, не проверено', 'nav piemērots, nav pārbaudīts'))],
      ],
      blocks: [
        seal(x('What each site did with the revocation', 'Что каждый сайт сделал с отзывом', 'Ko katra vietne izdarīja ar atsaukumu'), x('Confirmed at 1 of 3 sites', 'Подтверждено на 1 из 3 сайтов', 'Apstiprināts 1 no 3 vietnēm'), [
          { site: 'forum', name: SITES.forum.name, status: ring(x('Verified', 'Проверено', 'Pārbaudīts'), 'held', x('check at the site, 12:01 EET', 'проверка на сайте, 12:01 EET', 'pārbaude vietnē, 12:01 EET')), ring: 'on' },
          {
            site: 'hotel',
            name: SITES.hotel.name,
            status: ring(x('Notice stored', 'Уведомление сохранено', 'Paziņojums saglabāts'), 'open', x('12:00 EET, not applied', '12:00 EET, не применено', '12:00 EET, nav piemērots')),
            ring: 'asked',
            rows: [
              [x('This grant', 'Это поручение', 'Šis pilnvarojums'), x(`Search, reserve up to ${eur(HOTEL_LIMIT)}`, `Поиск, бронирование до ${eur(HOTEL_LIMIT)}`, `Meklēšana, rezervēšana līdz ${eur(HOTEL_LIMIT)}`)],
              [x('Revision', 'Ревизия', 'Revīzija'), x(`${REVOCATION.revision} asked; applied: no report`, `Целевая ${REVOCATION.revision}; применённая: сообщения нет`, `Mērķa ${REVOCATION.revision}; piemērotā: ziņojuma nav`)],
            ],
            link: w.link('detail', x('Open Hotel Linden', 'Открыть Hotel Linden', 'Atvērt Hotel Linden')),
          },
          { site: 'shop', name: SITES.shop.name, status: ring(x('Not reachable', 'Недоступен', 'Nav sasniedzams'), 'open', x('notice not delivered', 'уведомление не доставлено', 'paziņojums nav piegādāts')), ring: 'off' },
        ]),
      ],
      acts: { open: { text: x('Open the revocation', 'Открыть отзыв', 'Atvērt atsaukšanu'), kind: 'primary' } },
    }),
    active: () => ({
      title: air,
      crumb: agent.name,
      lead: x(
        `Atlas books flights at ${airline.name} without asking you, inside this grant. ${left} of ${limit} is left.`,
        `Atlas бронирует рейсы в ${airline.name}, не спрашивая вас, в пределах этого поручения. Осталось ${left} из ${limit}.`,
        `Atlas rezervē lidojumus pie ${airline.name}, jums nejautājot, šī pilnvarojuma robežās. Atlikums ir ${left} no ${limit}.`,
      ),
      blocks: [budget(SPENT), { kind: 'facts', rows: terms(ring(t.active, 'lit')) }, part(past())],
      acts: {
        pause: { text: x('Pause the grant', 'Приостановить поручение', 'Apturēt pilnvarojumu'), kind: 'quiet' },
        revoke,
        requested: { text: x('What was asked', 'Что было запрошено', 'Kas tika prasīts'), kind: 'plain' },
        delegation: { text: x('A grant that was passed on', 'Переданное дальше поручение', 'Tālāk nodots pilnvarojums'), kind: 'plain' },
        history: { text: t.history, kind: 'plain' },
      },
      events: {
        'budget-low': x('One more booking was paid: little is left', 'Оплачена ещё одна бронь: осталось мало', 'Apmaksāta vēl viena rezervācija: atlicis maz'),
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
      title: x(`${eur(airline.limit - SPENT - LATER)} is left`, `Осталось ${eur(airline.limit - SPENT - LATER)}`, `Atlicis ${eur(airline.limit - SPENT - LATER)}`),
      crumb: air,
      lead: x(
        `Atlas has spent ${eur(SPENT + LATER)} of ${limit} under this grant. A booking that costs more than ${eur(airline.limit - SPENT - LATER)} will come to you instead of going through.`,
        `Atlas потратил ${eur(SPENT + LATER)} из ${limit} по этому поручению. Бронь дороже ${eur(airline.limit - SPENT - LATER)} не пройдёт сама, а придёт к вам.`,
        `Atlas ar šo pilnvarojumu ir iztērējis ${eur(SPENT + LATER)} no ${limit}. Rezervācija, kas maksā vairāk par ${eur(airline.limit - SPENT - LATER)}, netiks izpildīta pati, bet nonāks pie jums.`,
      ),
      blocks: [
        budget(SPENT + LATER),
        { kind: 'facts', rows: terms(ring(x('Active, budget low', 'Активно, бюджет на исходе', 'Aktīvs, budžets beidzas'), 'alert'), SPENT + LATER) },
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
            [x('Two bookings at once', 'Две брони одновременно', 'Divas rezervācijas vienlaikus'), x('Counted one after the other. Together they never exceed the budget.', 'Считаются одна за другой. Вместе они никогда не превышают бюджет.', 'Tiek skaitītas viena pēc otras. Kopā tās nekad nepārsniedz budžetu.')],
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
      acts: { resume: { text: x('Resume the grant', 'Возобновить поручение', 'Atsākt pilnvarojumu'), kind: 'primary' }, revoke },
    }),
    expired: () => ({
      title: x('The term of this grant ended', 'Срок этого поручения истёк', 'Šī pilnvarojuma termiņš ir beidzies'),
      crumb: air,
      lead: x(
        `The grant ended on ${until}. Atlas stays connected to ${airline.name}; every booking now comes to you.`,
        `Поручение закончилось ${until}. Atlas остаётся подключён к ${airline.name}; каждая бронь теперь приходит к вам.`,
        `Pilnvarojums beidzās ${until}. Atlas paliek savienots ar ${airline.name}; katra rezervācija tagad nonāk pie jums.`,
      ),
      marks: [
        [t.state, ring(x('Ended', 'Завершено', 'Beidzies'), 'over', until)],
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
      acts: { history: { text: t.history, kind: 'quiet' }, connections: { text: t.connections, kind: 'plain' } },
    }),
    revoked: () => ({
      title: x('You revoked this grant', 'Вы отозвали это поручение', 'Jūs atsaucāt šo pilnvarojumu'),
      crumb: air,
      lead: x(
        `Since 14:13 EET on 29 Dec 2026 Atlas books nothing at ${airline.name} without your decision. One booking was stopped before it was sent; one command had already left.`,
        `С 14:13 EET 29 декабря 2026 Atlas ничего не бронирует в ${airline.name} без вашего решения. Одна бронь остановлена до отправки; одна команда уже ушла.`,
        `Kopš 2026. gada 29. decembra plkst. 14:13 EET Atlas neko nerezervē pie ${airline.name} bez jūsu lēmuma. Viena rezervācija apturēta pirms nosūtīšanas; viena komanda jau bija nosūtīta.`,
      ),
      marks: [
        [t.state, ring(x('Revoked', 'Отозвано', 'Atsaukts'), 'over', day('14:13'))],
        [x('Budget left', 'Остаток бюджета', 'Budžeta atlikums'), { text: left, note: x('no longer available', 'больше недоступны', 'vairs nav pieejami') }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Revoked by', 'Кто отозвал', 'Kas atsauca'), PEOPLE.owner],
            [x('The connection', 'Подключение', 'Savienojums'), x(`Stays: Atlas still signs in at ${airline.name}`, `Остаётся: Atlas по-прежнему входит в ${airline.name}`, `Paliek: Atlas joprojām pierakstās pie ${airline.name}`)],
            [x('Bookings already made', 'Уже сделанные брони', 'Jau veiktās rezervācijas'), x('Not undone by a revocation', 'Отзывом не отменяются', 'Atsaukšana tās neatceļ')],
            [x('To grant again', 'Чтобы выдать снова', 'Lai piešķirtu vēlreiz'), x('A new request and a new decision. This grant does not come back.', 'Новый запрос и новое решение. Это поручение не возвращается.', 'Jauns pieprasījums un jauns lēmums. Šis pilnvarojums neatgriežas.')],
          ],
        },
      ],
      acts: { result: { text: x('What was stopped and what was sent', 'Что остановлено и что отправлено', 'Kas apturēts un kas nosūtīts'), kind: 'primary' }, history: { text: t.history, kind: 'quiet' } },
    }),
    delegated: () => ({
      title: x('This grant was passed on once', 'Это поручение передано дальше один раз', 'Šis pilnvarojums ir nodots tālāk vienreiz'),
      crumb: air,
      lead: x(
        'Atlas gave a helper it started a narrower part of this grant: searching, never booking. A passed-on grant can only be narrower, and it stops when this one stops.',
        'Atlas передал запущенному им помощнику более узкую часть этого поручения: поиск, но не бронирование. Переданное поручение может быть только уже и прекращается вместе с этим.',
        'Atlas nodeva paša palaistam palīgam šaurāku šī pilnvarojuma daļu: meklēšanu, nekad rezervēšanu. Tālāk nodots pilnvarojums var būt tikai šaurāks un beidzas kopā ar šo.',
      ),
      blocks: [
        branch(
          x(
            'A separate branch of the demonstration: here you turned passing on to "Allowed, narrower only" when you set the limits.',
            'Отдельная ветка демонстрации: здесь при задании лимитов вы включили передачу дальше в режиме «Разрешена, только с сужением».',
            'Atsevišķs demonstrācijas zars: šeit, iestatot limitus, jūs ieslēdzāt tālāknodošanu režīmā «Atļauta, tikai sašaurinot».',
          ),
        ),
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
            [x('If you revoke this grant', 'Если вы отзовёте это поручение', 'Ja atsauksiet šo pilnvarojumu'), x('The helper loses its part at the same moment', 'Помощник теряет свою часть в тот же момент', 'Palīgs tajā pašā brīdī zaudē savu daļu')],
            [x('A wider part for the helper', 'Более широкая часть для помощника', 'Plašāka daļa palīgam'), x('Refused: a child never holds more than its parent', 'Отказ: дочернее поручение никогда не шире родительского', 'Atteikums: pakārtotais nekad nav plašāks par vecāku')],
          ],
        },
      ],
      acts: { back: { text: x('Back to the grant', 'Назад к поручению', 'Atpakaļ pie pilnvarojuma'), kind: 'quiet' }, revoke },
    }),
    'org-suspended': () => ({
      title: x(`${ORG.name} suspended this grant`, `${ORG.name} приостановил это поручение`, `${ORG.name} apturēja šo pilnvarojumu`),
      crumb: air,
      lead: x(
        `An administrator of ${ORG.name} suspended Atlas for the organization on 28 Dec 2026 at 09:40 EET. You did not do this and you cannot lift it; while it lasts, every booking is refused.`,
        `Администратор ${ORG.name} приостановил Atlas для организации 28 декабря 2026 в 09:40 EET. Вы этого не делали и снять приостановку не можете; пока она действует, каждая бронь отклоняется.`,
        `${ORG.name} administrators apturēja Atlas organizācijā 2026. gada 28. decembrī plkst. 09:40 EET. Jūs to nedarījāt un atcelt to nevarat; kamēr tas ir spēkā, katra rezervācija tiek noraidīta.`,
      ),
      marks: [
        [t.state, ring(x('Suspended by the organization', 'Приостановлено организацией', 'Organizācijas apturēts'), 'alert')],
        [x('By you', 'Вами', 'Jūs'), ring(x('No change', 'Без изменений', 'Bez izmaiņām'), 'held')],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Who can lift it', 'Кто может снять', 'Kas var atcelt'), x(`An administrator of ${ORG.name}`, `Администратор ${ORG.name}`, `${ORG.name} administrators`)],
            [x('Your grant', 'Ваше поручение', 'Jūsu pilnvarojums'), x(`Kept as you made it: ${left} of ${limit} left, until ${until}`, `Сохраняется в вашем виде: осталось ${left} из ${limit}, до ${until}`, `Saglabājas, kā to izveidojāt: atlikums ${left} no ${limit}, līdz ${until}`)],
            [x('When it is lifted', 'Когда приостановку снимут', 'Kad apturēšanu atcels'), x('The grant works again without a new decision of yours, if the term has not ended', 'Поручение снова действует без вашего нового решения, если срок не истёк', 'Pilnvarojums atkal darbojas bez jūsu jauna lēmuma, ja termiņš nav beidzies')],
            [x('You can still', 'Вы по-прежнему можете', 'Jūs joprojām varat'), x('Revoke it from the connections', 'Отозвать его из подключений', 'Atsaukt to no savienojumiem')],
          ],
        },
      ],
      acts: { history: { text: t.history, kind: 'quiet' }, connections: { text: t.connections, kind: 'plain' } },
    }),
  };
  return states[state]?.();
};

export const d12: Record<string, Entry> = {
  'D12-CONSENT': {
    build: consent,
    frame: 'gate',
    base: 'requested-granted',
    noun: ['the request', 'запрос', 'pieprasījums'],
    part: ['The list of rights asked', 'список запрошенных прав', 'prasīto tiesību saraksts'],
    says: {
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
    noun: ['the grant', 'поручение', 'pilnvarojums'],
    part: ['The history of this grant', 'история этого поручения', 'šī pilnvarojuma vēsture'],
    says: {
      stale: [
        'This grant was read 47 minutes ago; the limit is 15 minutes. The amount left may be lower now: refresh to see it. Revoking stays available.',
        'Это поручение прочитано 47 минут назад; предел — 15 минут. Остаток мог уменьшиться: обновите страницу, чтобы его увидеть. Отозвать можно в любом случае.',
        'Šis pilnvarojums nolasīts pirms 47 minūtēm; robeža ir 15 minūtes. Atlikums tagad var būt mazāks: atsvaidziniet, lai to redzētu. Atsaukt var jebkurā gadījumā.',
      ],
      offline: [
        'This is the grant as your device loaded it last, and it is not current. Nothing can be sent from here, a revocation included, until the connection returns.',
        'Это поручение в том виде, в каком его в прошлый раз загрузило ваше устройство, и оно уже не актуально. Отсюда ничего нельзя отправить, включая отзыв, пока соединение не вернётся.',
        'Šis ir pilnvarojums, kādu to iepriekš ielādēja jūsu ierīce, un tas vairs nav aktuāls. No šejienes neko nevar nosūtīt, arī atsaukšanu, līdz savienojums atgriežas.',
      ],
      reopen: [
        'You signed in again and came back to this grant. It is the one the server holds: its limits were not changed while you were away.',
        'Вы снова вошли и вернулись к этому поручению. Это то, что хранит сервер: пока вас не было, его лимиты не менялись.',
        'Jūs atkal pierakstījāties un atgriezāties pie šī pilnvarojuma. Tas ir serverī glabātais: kamēr bijāt prom, tā limiti nav mainīti.',
      ],
    },
  },
};
