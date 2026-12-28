// Wording only concept A uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import type { Locale } from '../shared/fixture';

const all = {
  en: { focal: 'identity', shown: 'Shown to {site}', kept: 'Only {owner} sees', alt: 'The passport of a demonstration agent. The pink plate is the part a site may read.' },
  ru: { focal: 'идентичность', shown: 'Видит {site}', kept: 'Видит только {owner}', alt: 'Паспорт демонстрационного агента. Розовая плашка показывает часть, которую может прочитать сайт.' },
  lv: { focal: 'identitāte', shown: 'Redz {site}', kept: 'Redz tikai {owner}', alt: 'Demonstrācijas aģenta pase. Rozā laukums rāda daļu, ko drīkst lasīt vietne.' },
};
export const words = (locale: Locale) => all[locale];
