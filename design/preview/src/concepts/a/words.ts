// Wording only concept A uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import { owner, type Locale } from '../shared/fixture';

const all = {
  en: {
    focal: 'identity',
    shown: 'Shown to {site}',
    kept: 'Only {owner} sees',
    alt: 'The passport of a demonstration agent. The pink plate is the part a site may read.',
    notYours: `Only ${owner} can pause or stop access. A site cannot.`,
    was: 'Was granted',
    waiting: '{site} is offline. It keeps the link {link} until it reconnects and confirms.',
    others: 'Other connections are not shown to {site}.',
    short: { owner: 'Owner', site: 'Site', forum: 'Forum', hotel: 'Hotel' },
  },
  ru: {
    focal: 'идентичность',
    shown: 'Видит {site}',
    kept: 'Видит только {owner}',
    alt: 'Паспорт демонстрационного агента. Розовая плашка показывает часть, которую может прочитать сайт.',
    notYours: `Приостановить или прекратить доступ может только ${owner}. Сайту это недоступно.`,
    was: 'Было выдано',
    waiting: '{site} не в сети. Связь {link} остаётся у сервиса, пока он не подключится и не подтвердит.',
    others: 'Другие подключения {site} не видит.',
    short: { owner: 'Владелец', site: 'Сайт', forum: 'Форум', hotel: 'Отель' },
  },
  lv: {
    focal: 'identitāte',
    shown: 'Redz {site}',
    kept: 'Redz tikai {owner}',
    alt: 'Demonstrācijas aģenta pase. Rozā laukums rāda daļu, ko drīkst lasīt vietne.',
    notYours: `Apturēt vai pārtraukt piekļuvi var tikai ${owner}. Vietne to nevar.`,
    was: 'Bija piešķirts',
    waiting: '{site} nav tiešsaistē. Saite {link} paliek pie pakalpojuma, līdz tas atkal pieslēdzas un apstiprina.',
    others: 'Citus savienojumus {site} neredz.',
    short: { owner: 'Īpašnieks', site: 'Vietne', forum: 'Forums', hotel: 'Viesnīca' },
  },
};
export const words = (locale: Locale) => all[locale];
