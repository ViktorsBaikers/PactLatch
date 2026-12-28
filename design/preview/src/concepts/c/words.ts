// Wording only concept C uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import type { Locale } from '../shared/fixture';

const all = {
  en: {
    closed: 'Closed to {site}',
    unseen: 'Not visible from {site}',
    knows: 'knows {agent} as',
    record: 'The record of a demonstration agent, as its owner holds it.',
    board: 'Three services under the line. Each has a latch that ends its access.',
  },
  ru: {
    closed: 'Закрыто для {site}',
    unseen: 'Не видно со стороны {site}',
    knows: 'знает агента {agent} как',
    record: 'Запись демонстрационного агента в том виде, в каком её хранит владелец.',
    board: 'Три сервиса под линией. У каждого своя защёлка, которая прекращает его доступ.',
  },
  lv: {
    closed: 'Slēgts: {site}',
    unseen: 'No {site} puses nav redzams',
    knows: 'pazīst aģentu {agent} kā',
    record: 'Demonstrācijas aģenta ieraksts, kādu to glabā īpašnieks.',
    board: 'Trīs pakalpojumi zem līnijas. Katram ir savs aizbīdnis, kas izbeidz tā piekļuvi.',
  },
};
export const words = (locale: Locale) => all[locale];
