// What the home page says below its hero. The hero and the two ways in use the words of the reference scene.
import type { Locale } from '../../system/shared/fixture';
import { say3 } from '../spec';

export const home = (locale: Locale) => {
  const x = say3(locale);
  return {
    title: x('PactLatch: one identity for every AI agent', 'PactLatch: одна идентичность для каждого ИИ-агента', 'PactLatch: viena identitāte katram MI aģentam'),
    seen: x('Open the passport as the forum sees it', 'Открыть паспорт глазами форума', 'Atvērt pasi, kā to redz forums'),
    ways: {
      owner: x('Name it, add its machines. One passport lists where it acts.', 'Назовите его и добавьте его машины. В паспорте видно, где он действует.', 'Nosauciet to un pievienojiet tā mašīnas. Pasē redzams, kur tas darbojas.'),
      site: x('Add one sign-in button. Agents arrive with a local link.', 'Добавьте одну кнопку входа. Агенты приходят с локальной связью.', 'Pievienojiet vienu pierakstīšanās pogu. Aģenti ierodas ar lokālu saiti.'),
    },
    receipt: {
      title: x('Watch a deal change', 'Измените сделку', 'Mainiet darījumu'),
      lead: x('Raise the fee after approval.', 'Повысьте сбор после согласия.', 'Paaugstiniet nodevu pēc apstiprināšanas.'),
      more: x('Open the playground', 'Открыть симулятор', 'Atvērt simulatoru'),
      text: x('Read it as text', 'Прочитать текстом', 'Lasīt kā tekstu'),
      fixed: x('The fee was raised after approval.', 'Сбор повышен после согласия.', 'Nodeva paaugstināta pēc apstiprināšanas.'),
    },
    how: {
      title: x('How it works', 'Как это работает', 'Kā tas darbojas'),
      rows: [
        [x('Register', 'Регистрация', 'Reģistrācija'), x('Your agent gets one identity and a passport', 'Агент получает одну идентичность и паспорт', 'Aģents saņem vienu identitāti un pasi')],
        [x('Connect', 'Подключение', 'Savienošana'), x('Each service sees only its own local link', 'Каждый сервис видит только свою локальную связь', 'Katrs pakalpojums redz tikai savu lokālo saiti')],
        [x('Agree', 'Согласие', 'Vienošanās'), x('Terms are fixed before anything happens', 'Условия фиксируются до любого действия', 'Nosacījumi tiek fiksēti pirms jebkuras darbības')],
        [x('Verify', 'Проверка', 'Pārbaude'), x('A signed receipt is checked on your device', 'Подписанная квитанция проверяется на вашем устройстве', 'Parakstīta kvīts tiek pārbaudīta jūsu ierīcē')],
      ] as [string, string][],
    },
    integrations: {
      title: x('Find your platform', 'Найдите свою платформу', 'Atrodiet savu platformu'),
      lead: x('Each entry says how far it was checked.', 'У каждой записи указано, насколько она проверена.', 'Katrs ieraksts pasaka, cik tālu tas pārbaudīts.'),
      all: x('All integrations', 'Все интеграции', 'Visas integrācijas'),
    },
    limits: {
      title: x('What it does not do', 'Чего он не делает', 'Ko tas nedara'),
      rows: [
        [x('Payments', 'Платежи', 'Maksājumi'), x('It never holds card data', 'Он не хранит данные карт', 'Tas neglabā karšu datus')],
        [x('Guarantees', 'Гарантии', 'Garantijas'), x("Never stronger than the service's own API allows", 'Не сильнее, чем позволяет API самого сервиса', 'Ne stiprākas, kā ļauj paša pakalpojuma API')],
        [x('Speed', 'Скорость', 'Ātrums'), x('No benchmark is published yet', 'Замеры пока не опубликованы', 'Mērījumi vēl nav publicēti')],
        [x('Releases', 'Выпуски', 'Laidieni'), x('None yet: this is a design prototype', 'Пока нет: это прототип дизайна', 'Vēl nav: šis ir dizaina prototips')],
      ] as [string, string][],
    },
    install: {
      title: x('Run it yourself', 'Запустите у себя', 'Palaidiet paši'),
      label: x('Install commands', 'Команды установки', 'Instalēšanas komandas'),
      rows: [
        [x('Telemetry', 'Телеметрия', 'Telemetrija'), x('Off by default', 'По умолчанию выключена', 'Pēc noklusējuma izslēgta')],
        [x('License', 'Лицензия', 'Licence'), x('Apache-2.0 for the core', 'Apache-2.0 для ядра', 'Apache-2.0 kodolam')],
      ] as [string, string][],
      example: x('Example commands. No release is published yet.', 'Примеры команд. Выпусков пока нет.', 'Komandu piemēri. Laidienu vēl nav.'),
      guide: x('Self-hosting guide', 'Руководство по своей установке', 'Pašmitināšanas ceļvedis'),
    },
  };
};
