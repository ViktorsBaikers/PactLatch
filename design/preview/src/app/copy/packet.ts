// The dispute packet of the story (K04): what goes in and what is left out. The choice of fields, the recipient's view and the printed page read the same two lists.
// The recipient's copy names no other service and does not call the owner "you".
import { AGREED, NOW, SITES, airline, money, type Locale } from '../../system/shared/fixture';
import { say3 } from '../../site/spec';
import { IDS } from '../ids';

export interface Statement {
  name: string;
  // Who states it.
  by: string;
  value: string;
  code?: boolean;
  // The fact the two sides disagree about.
  disputed?: boolean;
  // The fact that is read from another system and may fail to load.
  read?: boolean;
}
export const packetLists = (locale: Locale, charged: string, reader: 'owner' | 'recipient' = 'owner'): { statements: Statement[]; leftOut: { name: string; why: string }[] } => {
  const x = say3(locale);
  const owner = x(`The owner of ${airline.link}`, `Владелец ${airline.link}`, `${airline.link} īpašnieks`);
  const first = money(AGREED.total, locale);
  const agreed = money(NOW.total, locale);
  return {
    statements: [
      { name: x('Authority at that time', 'Полномочие на тот момент', 'Pilnvara tajā brīdī'), by: 'PactLatch', value: x('One-time permission on revision 2, 29 Dec 2026, 14:12 EET', 'Разовое разрешение на версию условий 2, 29 декабря 2026, 14:12 EET', 'Vienreizēja atļauja noteikumu 2. versijai, 2026. gada 29. decembrī, 14:12 EET') },
      { name: x('Revisions of the terms', 'Версии условий', 'Noteikumu versijas'), by: airline.name, value: x(`${first}, then ${agreed}`, `${first}, затем ${agreed}`, `${first}, pēc tam ${agreed}`) },
      { name: x('Consent', 'Согласие', 'Piekrišana'), by: reader === 'recipient' ? owner : x('You', 'Вы', 'Jūs'), value: x(`To ${agreed}, 29 Dec 2026, 14:12 EET`, `На ${agreed}, 29 декабря 2026, 14:12 EET`, `Par ${agreed}, 2026. gada 29. decembrī, 14:12 EET`) },
      { name: x('Statement of the executor', 'Утверждение исполнителя', 'Izpildītāja apgalvojums'), by: airline.name, value: IDS.request, code: true },
      { name: x('Facts of the observer', 'Факты наблюдателя', 'Novērotāja fakti'), by: 'PactLatch', value: x(`The charge read back: ${charged}, 29 Dec 2026, 14:13 EET`, `Перечитанное списание: ${charged}, 29 декабря 2026, 14:13 EET`, `Nolasītais maksājums: ${charged}, 2026. gada 29. decembrī, 14:13 EET`), read: true },
      { name: x('Receipt', 'Квитанция', 'Kvīts'), by: 'PactLatch', value: IDS.receipts.mismatch, code: true },
      { name: x('Acknowledgment', 'Подтверждение приёма', 'Saņemšanas apstiprinājums'), by: airline.name, value: x('The receipt arrived, 29 Dec 2026, 14:15 EET', 'Квитанция получена, 29 декабря 2026, 14:15 EET', 'Kvīts saņemta, 2026. gada 29. decembrī, 14:15 EET') },
      { name: x('Gaps', 'Пропуски', 'Iztrūkumi'), by: 'PactLatch', value: x(`1 original is missing: the payment record stays with ${airline.name}`, `Нет 1 оригинала: платёжная запись остаётся у ${airline.name}`, `Trūkst 1 oriģināla: maksājuma ieraksts paliek pie ${airline.name}`) },
      { name: x('Disputed fields', 'Спорные поля', 'Apstrīdētie lauki'), by: reader === 'recipient' ? owner : x('You', 'Вы', 'Jūs'), value: x(`The charge: ${charged} against ${agreed} agreed`, `Списание: ${charged} при согласованных ${agreed}`, `Maksājums: ${charged}, saskaņots ${agreed}`), disputed: true },
    ],
    leftOut: [
      reader === 'recipient'
        ? { name: x('Other services', 'Другие сервисы', 'Citi pakalpojumi'), why: x('They are no part of this dispute.', 'К этому спору они не относятся.', 'Uz šo strīdu tie neattiecas.') }
        : { name: x(`Connections at ${SITES.forum.name}, ${SITES.hotel.name} and ${SITES.shop.name}`, `Подключения в ${SITES.forum.name}, ${SITES.hotel.name} и ${SITES.shop.name}`, `Savienojumi ${SITES.forum.name}, ${SITES.hotel.name} un ${SITES.shop.name}`), why: x('Other services are no part of this dispute. The recipient reads "other services", without their names.', 'Другие сервисы не относятся к этому спору. Получатель видит «другие сервисы», без названий.', 'Citi pakalpojumi uz šo strīdu neattiecas. Saņēmējs redz "citi pakalpojumi", bez nosaukumiem.') },
      { name: x('Email and phone', 'Почта и телефон', 'E-pasts un tālrunis'), why: x('Personal contacts. Named as left out.', 'Личные контакты. Названы как исключённые.', 'Personiskie kontakti. Nosaukti kā izslēgti.') },
      { name: x('Document number of the passenger', 'Номер документа пассажира', 'Pasažiera dokumenta numurs'), why: x('A charge is settled without it. Named as left out.', 'Спор о списании решается без него. Назван как исключённый.', 'Strīdu par maksājumu atrisina bez tā. Nosaukts kā izslēgts.') },
    ],
  };
};
