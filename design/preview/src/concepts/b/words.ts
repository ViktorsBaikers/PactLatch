// Wording only concept B uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import type { Locale } from '../shared/fixture';

const all = {
  en: { caption: 'One connection, two sides', ownerSide: '{owner} sees', siteSide: '{site} sees', alt: 'A demonstration agent read from two sides. A fact is set once where the sides agree and splits in two where they differ.' },
  ru: { caption: 'Одно подключение, две стороны', ownerSide: 'Видит {owner}', siteSide: 'Видит {site}', alt: 'Демонстрационный агент с двух сторон. Совпадающий факт записан один раз, различающийся расходится надвое.' },
  lv: { caption: 'Viens savienojums, divas puses', ownerSide: 'Redz {owner}', siteSide: 'Redz {site}', alt: 'Demonstrācijas aģents no divām pusēm. Sakrītošs fakts ir pierakstīts vienreiz, atšķirīgs sadalās divos.' },
};
export const words = (locale: Locale) => all[locale];
