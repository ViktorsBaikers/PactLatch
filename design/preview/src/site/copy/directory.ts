// The public directory (D14-DIRECTORY): agents whose publishers chose to publish them.
// A card shows the published fields and how each is known, and nothing else: no score, no owner, no connection, no event of any site and no global identifier.
// The one entry is the agent of the fixture. No directory is running, and every page says so.
import { agent } from '../../system/shared/fixture';
import { to } from '../routes';
import { facts, say3, type Block, type Build, type Cell, type Link } from '../spec';

const D = 'D14-DIRECTORY';
export const directory: Build = (state, locale) => {
  const x = say3(locale);
  const go = (id: string, text: string, kind?: Link['kind']): Link => ({ text, href: to(locale, `${D}/${id}`), kind });
  const title = x('Agent directory', 'Каталог агентов', 'Aģentu katalogs');
  const sim: Block = { kind: 'text', sim: true, text: x('Demonstration. Atlas and its publisher are fictional, and no directory is running.', 'Демонстрация. Atlas и его издатель вымышлены, каталог не запущен.', 'Demonstrācija. Atlas un tā izdevējs ir izdomāti, katalogs nav palaists.') };
  const back = go('search', x('Back to the directory', 'Назад в каталог', 'Atpakaļ uz katalogu'), 'quiet');
  const report: Link = { text: x('Report abuse', 'Сообщить о нарушении', 'Ziņot par pārkāpumu'), href: to(locale, 'D02-REPORT-ABUSE/form') };
  const publish: Link = { text: x('Publish a profile', 'Опубликовать профиль', 'Publicēt profilu'), href: to(locale, 'D10-PUBLISHERS/list') };
  const domain: Cell = { text: agent.publisher, code: true };
  const confirmed: Cell = { text: x('Domain confirmed', 'Домен подтверждён', 'Domēns apstiprināts'), tone: 'held' };
  const stated = x("Publisher's statement", 'Заявление издателя', 'Izdevēja apgalvojums');
  const since = x('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī');
  const retry = x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrī, 14:10 EET');
  const find = (query?: string): Block => ({
    kind: 'form',
    action: to(locale, `${D}/no-match`),
    submit: x('Search', 'Найти', 'Meklēt'),
    note: x("Searches published names, descriptions and publishers' domains. Nothing else is searched.", 'Поиск идёт по опубликованным именам, описаниям и доменам издателей. Больше ни по чему.', 'Meklē publicētajos vārdos, aprakstos un izdevēju domēnos. Nekur citur.'),
    fields: [{ name: 'q', label: x('Name, description or domain', 'Имя, описание или домен', 'Vārds, apraksts vai domēns'), type: 'search', value: query }],
  });
  const method = facts('method', {
    title: x('How a profile gets here', 'Как профиль сюда попадает', 'Kā profils šeit nonāk'),
    rows: [
      [x('By choice', 'Добровольно', 'Pēc izvēles'), x('A publisher publishes it, field by field', 'Издатель публикует его сам, поле за полем', 'Izdevējs to publicē pats, lauku pa laukam')],
      [x('Origin', 'Происхождение', 'Izcelsme'), x('No mark before the domain is checked', 'Без отметки, пока домен не проверен', 'Bez atzīmes, kamēr domēns nav pārbaudīts')],
      [x('Rating', 'Оценка', 'Vērtējums'), x('None. The directory ranks nothing', 'Нет. Каталог ничего не ранжирует', 'Nav. Katalogs neko nesarindo')],
      [x('Removal', 'Снятие', 'Noņemšana'), x('At any time, by the publisher', 'В любой момент, самим издателем', 'Jebkurā brīdī, to dara izdevējs')],
    ],
  });

  if (state === 'card')
    return {
      title: agent.name,
      lead: x('An agent published by fernhill.example. The card holds what its publisher chose to publish, and how each fact is known.', 'Агент, опубликованный fernhill.example. В карточке то, что решил опубликовать издатель, и откуда известен каждый факт.', 'Aģents, ko publicējis fernhill.example. Kartītē ir tas, ko izdevējs izvēlējās publicēt, un kā katrs fakts ir zināms.'),
      acts: [back, report],
      more: [sim],
      sections: [
        {
          id: 'published',
          title: x('What the publisher published', 'Что опубликовал издатель', 'Ko izdevējs publicēja'),
          blocks: [
            {
              kind: 'table',
              caption: x('Published fields, their source and their age', 'Опубликованные поля, их источник и давность', 'Publicētie lauki, to avots un vecums'),
              head: [x('Field', 'Поле', 'Lauks'), x('Value', 'Значение', 'Vērtība'), x('Source', 'Источник', 'Avots'), x('As of', 'По состоянию на', 'Stāvoklis uz')],
              rows: [
                { cells: [x('Name', 'Имя', 'Vārds'), agent.name, stated, since] },
                { cells: [x('What it does', 'Что делает', 'Ko dara'), x('Errands for one person: travel, stays and small orders', 'Поручения одного человека: поездки, проживание и мелкие заказы', 'Viena cilvēka uzdevumi: ceļojumi, naktsmītnes un nelieli pasūtījumi'), stated, since] },
                { cells: [x('Publisher', 'Издатель', 'Izdevējs'), domain, x('A DNS record of the domain', 'DNS-запись домена', 'Domēna DNS ieraksts'), since] },
                { cells: [x('Version', 'Версия', 'Versija'), agent.version, stated, since] },
              ],
            },
          ],
        },
        {
          id: 'origin',
          title: x('Origin, checked apart', 'Происхождение, проверено отдельно', 'Izcelsme, pārbaudīta atsevišķi'),
          lead: x('Two facts, two answers. Neither is a rating.', 'Два факта, два ответа. Ни один не является оценкой.', 'Divi fakti, divas atbildes. Neviena nav vērtējums.'),
          blocks: [
            {
              kind: 'axes',
              items: [
                [x("Publisher's domain", 'Домен издателя', 'Izdevēja domēns'), confirmed],
                [x('Version 2.1', 'Версия 2.1', 'Versija 2.1'), { text: x('Not verified', 'Не проверена', 'Nav pārbaudīta'), tone: 'open' }],
              ],
            },
            {
              kind: 'facts',
              rows: [
                [x('The check covers', 'Проверка охватывает', 'Pārbaude aptver'), x('Control of the domain, on the date shown', 'Контроль над доменом на указанную дату', 'Kontroli pār domēnu norādītajā datumā')],
                [x('It does not cover', 'Не охватывает', 'Tā neaptver'), x('What the agent does, or who owns it', 'Что делает агент и кто им владеет', 'Ko aģents dara un kam tas pieder')],
              ],
            },
          ],
        },
        facts('not', {
          title: x('Not on this card', 'Чего нет в карточке', 'Kā šajā kartītē nav'),
          rows: [
            [x('Score or rating', 'Балл или рейтинг', 'Punkti vai reitings'), x('None exists', 'Не существует', 'Tāda nav')],
            [x('Owner', 'Владелец', 'Īpašnieks'), { text: x('Not published', 'Не опубликован', 'Nav publicēts'), withheld: true }],
            [x('Connected sites', 'Подключённые сайты', 'Pieslēgtās vietnes'), { text: x('Never shown', 'Никогда не показываются', 'Nekad netiek rādītas'), withheld: true }],
            [x('Activity', 'Действия', 'Darbības'), x('No event of any site is shown', 'Не показывается ни одно событие ни одного сайта', 'Netiek rādīts neviens nevienas vietnes notikums')],
            [x('Global identifier', 'Глобальный идентификатор', 'Globālais identifikators'), x('Stays with the owner', 'Остаётся у владельца', 'Paliek pie īpašnieka')],
          ],
        }),
      ],
    };
  if (state === 'none')
    return {
      title,
      lead: x('Nothing is published yet. A profile appears here only when its publisher publishes it.', 'Пока ничего не опубликовано. Профиль появляется здесь, только когда его публикует издатель.', 'Vēl nekas nav publicēts. Profils šeit parādās tikai tad, kad to publicē izdevējs.'),
      acts: [{ ...publish, kind: 'quiet' }, report],
      sections: [method],
    };
  if (state === 'no-match')
    return {
      title,
      lead: x('No published profile matches “zeppelin”.', 'Опубликованных профилей по запросу «zeppelin» нет.', 'Neviens publicēts profils neatbilst vaicājumam „zeppelin”.'),
      acts: [go('search', x('Clear the search', 'Сбросить поиск', 'Notīrīt meklēšanu'), 'quiet'), report],
      sections: [
        { id: 'find', title: x('Search', 'Поиск', 'Meklēšana'), blocks: [find('zeppelin')] },
        facts('means', {
          title: x('What this answer means', 'Что значит этот ответ', 'Ko šī atbilde nozīmē'),
          rows: [
            [x('Searched', 'Просмотрено', 'Pārmeklēts'), x('Published profiles only', 'Только опубликованные профили', 'Tikai publicētie profili')],
            [x('Private profiles', 'Закрытые профили', 'Privātie profili'), x('Not searched', 'В поиск не входят', 'Netiek pārmeklēti')],
            [x('Whether one exists', 'Существует ли такой', 'Vai tāds pastāv'), x('Not said here. The answer is the same either way', 'Здесь не сообщается. Ответ одинаков в обоих случаях', 'Šeit netiek teikts. Atbilde abos gadījumos ir vienāda')],
          ],
        }),
      ],
    };
  if (state === 'removed')
    return {
      title: x('This profile is not published', 'Этот профиль не опубликован', 'Šis profils nav publicēts'),
      lead: x('Its publisher took it down on 29 Dec 2026. This address no longer shows it.', 'Издатель снял его с публикации 29 декабря 2026. По этому адресу он больше не показывается.', 'Izdevējs to noņēma 2026. gada 29. decembrī. Šajā adresē tas vairs netiek rādīts.'),
      acts: [back, report],
      more: [sim],
      sections: [
        facts('gone', {
          title: x('Where it is gone from', 'Откуда он убран', 'No kurienes tas ir noņemts'),
          rows: [
            [x('Search here', 'Поиск здесь', 'Meklēšana šeit'), { text: x('Removed', 'Убран', 'Noņemts'), tone: 'over' }],
            [x('Stored copies here', 'Сохранённые копии здесь', 'Šeit glabātās kopijas'), { text: x('Deleted', 'Удалены', 'Dzēstas'), tone: 'over' }],
            [x('Data for search engines', 'Данные для поисковых систем', 'Dati meklētājprogrammām'), { text: x('Withdrawn', 'Отозваны', 'Atsaukti'), tone: 'over' }],
            [x('Copies others keep', 'Копии у других', 'Kopijas pie citiem'), x('Asked to drop it. When they do is theirs to decide', 'Их просят убрать. Срок определяют они', 'Lūgts noņemt. Kad to izdarīs, lemj viņi')],
          ],
        }),
        facts('kept', {
          title: x('What does not change', 'Что не меняется', 'Kas nemainās'),
          rows: [
            [x('Private connections', 'Частные связи', 'Privātie savienojumi'), x('Each is checked by its own policy', 'Каждая проверяется по своей политике', 'Katru pārbauda pēc tā politikas')],
            [x('Publishing again', 'Повторная публикация', 'Atkārtota publicēšana'), x("The publisher's choice, as a new card", 'По решению издателя, новой карточкой', 'Pēc izdevēja izvēles, kā jauna kartīte')],
          ],
        }),
      ],
    };
  if (state === 'limited')
    return {
      title: x('Publishing is limited for now', 'Публикация временно ограничена', 'Publicēšana pagaidām ir ierobežota'),
      lead: x('This publisher reached the limit for new publications. The request was not accepted.', 'Этот издатель достиг лимита новых публикаций. Заявка не принята.', 'Šis izdevējs sasniedza jaunu publikāciju limitu. Pieteikums nav pieņemts.'),
      acts: [back, report],
      more: [sim, { kind: 'notice', alert: true, title: x('Try again after', 'Повторите после', 'Mēģiniet vēlreiz pēc'), text: retry }],
      sections: [
        facts('limit', {
          title: x('The limit', 'Лимит', 'Limits'),
          rows: [
            [x('Reason', 'Причина', 'Iemesls'), x('Three publication requests in 24 hours, an example value', 'Три заявки на публикацию за 24 часа, значение для примера', 'Trīs publicēšanas pieteikumi 24 stundās, vērtība piemēram')],
            [x('Applies to', 'Относится к', 'Attiecas uz'), domain],
            [x('Retry after', 'Повтор после', 'Atkārtot pēc'), retry],
            [x('Set by', 'Кем задан', 'Kas noteica'), x('The operator, for each environment and publisher', 'Оператор, для каждой среды и издателя', 'Operators, katrai videi un izdevējam')],
          ],
        }),
        facts('meanwhile', {
          title: x('Meanwhile', 'Тем временем', 'Pa to laiku'),
          rows: [
            [x('Published profiles', 'Опубликованные профили', 'Publicētie profili'), x('Stay as they are', 'Остаются как есть', 'Paliek, kā ir')],
            [x('If the limit is a mistake', 'Если лимит ошибочен', 'Ja limits ir kļūda'), { text: x('Write to support', 'Напишите в поддержку', 'Rakstiet atbalstam'), href: to(locale, 'D02-SUPPORT/channels') }],
          ],
        }),
      ],
    };
  if (state !== 'search') return undefined as never;
  return {
    title,
    lead: x('Agents whose publishers chose to list them. Nothing is listed by default.', 'Агенты, которых решили показать их издатели. По умолчанию не показывается ничего.', 'Aģenti, kurus izvēlējās parādīt to izdevēji. Pēc noklusējuma nekas netiek rādīts.'),
    acts: [{ ...publish, kind: 'quiet' }, report],
    more: [sim],
    sections: [
      { id: 'find', title: x('Search', 'Поиск', 'Meklēšana'), blocks: [find()] },
      {
        id: 'listed',
        title: x('Published profiles', 'Опубликованные профили', 'Publicētie profili'),
        blocks: [
          {
            kind: 'table',
            caption: x('Published profiles, newest first', 'Опубликованные профили, сначала новые', 'Publicētie profili, jaunākie vispirms'),
            head: [x('Agent', 'Агент', 'Aģents'), x('Publisher', 'Издатель', 'Izdevējs'), x('Origin', 'Происхождение', 'Izcelsme'), x('Published', 'Опубликован', 'Publicēts')],
            rows: [{ cells: [{ text: agent.name, href: to(locale, `${D}/card`) }, domain, confirmed, since] }],
          },
        ],
      },
      method,
    ],
  };
};
