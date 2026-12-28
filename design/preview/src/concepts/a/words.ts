// Wording only concept A uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import { owner, type Locale } from '../shared/fixture';

const all = {
  en: {
    focal: 'identity',
    shown: 'Shown to {site}',
    kept: 'Only {owner} sees',
    alt: 'The passport of a demonstration agent. The pink plate is the part a site may read.',
    notYours: `Only ${owner} can pause or stop access. A site cannot.`,
  },
  ru: {
    focal: 'идентичность',
    shown: 'Видит {site}',
    kept: 'Видит только {owner}',
    alt: 'Паспорт демонстрационного агента. Розовая плашка показывает часть, которую может прочитать сайт.',
    notYours: `Приостановить или прекратить доступ может только ${owner}. Сайту это недоступно.`,
  },
  lv: {
    focal: 'identitāte',
    shown: 'Redz {site}',
    kept: 'Redz tikai {owner}',
    alt: 'Demonstrācijas aģenta pase. Rozā laukums rāda daļu, ko drīkst lasīt vietne.',
    notYours: `Apturēt vai pārtraukt piekļuvi var tikai ${owner}. Vietne to nevar.`,
  },
};
export const words = (locale: Locale) => all[locale];
