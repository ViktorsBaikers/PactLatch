// Wording only concept B uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import type { Locale } from '../shared/fixture';

const all = {
  en: {
    caption: 'One connection, two sides',
    ownerSide: '{owner} sees',
    siteSide: '{site} sees',
    alt: 'A demonstration agent read from two sides. A fact is set once where the sides agree and splits in two where they differ.',
    asked: '{site} asked, {owner} granted',
    allGranted: 'Everything {site} asked for was granted.',
    ownerOnly: 'Only {owner} can pause or stop access.',
    terms: 'One flight, two revisions',
    license: 'License',
  },
  ru: {
    caption: 'Одно подключение, две стороны',
    ownerSide: 'Видит {owner}',
    siteSide: 'Видит {site}',
    alt: 'Демонстрационный агент с двух сторон. Совпадающий факт записан один раз, различающийся расходится надвое.',
    asked: 'Запрос {site}, решение {owner}',
    allGranted: 'Всё, что запросил {site}, выдано.',
    ownerOnly: 'Приостановить или остановить доступ может только {owner}.',
    terms: 'Один перелёт, две версии',
    license: 'Лицензия',
  },
  lv: {
    caption: 'Viens savienojums, divas puses',
    ownerSide: 'Redz {owner}',
    siteSide: 'Redz {site}',
    alt: 'Demonstrācijas aģents no divām pusēm. Sakrītošs fakts ir pierakstīts vienreiz, atšķirīgs sadalās divos.',
    asked: '{site} lūdza, {owner} piešķīra',
    allGranted: 'Viss, ko lūdza {site}, ir piešķirts.',
    ownerOnly: 'Apturēt vai atsaukt piekļuvi var tikai {owner}.',
    terms: 'Viens lidojums, divas versijas',
    license: 'Licence',
  },
};
export const words = (locale: Locale) => all[locale];
