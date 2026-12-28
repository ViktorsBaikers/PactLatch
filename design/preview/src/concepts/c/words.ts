// Wording only concept C uses. Shared wording stays in ../shared/copy.ts. RU and LV are drafts for the owner's review.
import type { Locale } from '../shared/fixture';

const all = {
  en: {
    closed: 'Closed to {site}',
    unseen: 'Not visible from {site}',
    knows: 'knows {agent} as',
    record: 'The record of a demonstration agent, as its owner holds it.',
    board: 'Three services under the line. Each has a latch that pauses its access.',
    unconfirmed: 'Stop pending',
    stop: 'The three connections and what each service answered after access was stopped.',
    pending: 'Open until you decide',
    latched: 'Approved',
    refused: 'Declined',
    agreedAlt: 'The total the owner approved, on the owner\'s side of the line.',
    nowAlt: 'The total the airline asks now, on its side of the line.',
  },
  ru: {
    closed: 'Закрыто для {site}',
    unseen: 'Не видно со стороны {site}',
    knows: 'знает агента {agent} как',
    record: 'Запись демонстрационного агента в том виде, в каком её хранит владелец.',
    board: 'Три сервиса под линией. У каждого своя защёлка, которая приостанавливает его доступ.',
    unconfirmed: 'Ждёт подтверждения',
    stop: 'Три подключения и ответ каждого сервиса после остановки доступа.',
    pending: 'Открыто до вашего решения',
    latched: 'Согласовано',
    refused: 'Отказано',
    agreedAlt: 'Сумма, которую согласовал владелец, на его стороне линии.',
    nowAlt: 'Сумма, которую авиакомпания запрашивает сейчас, на её стороне линии.',
  },
  lv: {
    closed: 'Slēgts: {site}',
    unseen: 'No {site} puses nav redzams',
    knows: 'pazīst aģentu {agent} kā',
    record: 'Demonstrācijas aģenta ieraksts, kādu to glabā īpašnieks.',
    board: 'Trīs pakalpojumi zem līnijas. Katram ir savs aizbīdnis, kas aptur tā piekļuvi.',
    unconfirmed: 'Gaida apstiprinājumu',
    stop: 'Trīs savienojumi un katra pakalpojuma atbilde pēc piekļuves apturēšanas.',
    pending: 'Atvērts līdz jūsu lēmumam',
    latched: 'Apstiprināts',
    refused: 'Atteikts',
    agreedAlt: 'Summa, ko apstiprināja īpašnieks, viņa līnijas pusē.',
    nowAlt: 'Summa, ko aviokompānija prasa tagad, tās līnijas pusē.',
  },
};
export const words = (locale: Locale) => all[locale];
