// What the home page says below its hero. The hero and the two ways in use the words of the reference scene.
import type { Locale } from '../../system/shared/fixture';
import { say3 } from '../spec';

export const home = (locale: Locale) => {
  const x = say3(locale);
  return {
    title: x('PactLatch: one identity for every AI agent', 'PactLatch: одна идентичность для каждого ИИ-агента', 'PactLatch: viena identitāte katram MI aģentam'),
    fiction: x('Every name here is fictional.', 'Все имена здесь вымышлены.', 'Visi vārdi šeit ir izdomāti.'),
    seen: x('Open the passport', 'Открыть паспорт', 'Atvērt pasi'),
    ways: {
      owner: x('Name it, add its machines. One passport lists where it acts.', 'Назовите его и добавьте его машины. В паспорте видно, где он действует.', 'Nosauciet to un pievienojiet tā mašīnas. Pasē redzams, kur tas darbojas.'),
      site: x('Add one sign-in button. Agents arrive with a local link.', 'Добавьте одну кнопку входа. Агенты приходят с локальной связью.', 'Pievienojiet vienu pierakstīšanās pogu. Aģenti ierodas ar vietējo saiti.'),
    },
    // What the switch would say about each site, said once for all three where no switch works.
    each: x('Each site sees one link: no owner, no instances.', 'Каждый сайт видит одну связь: ни владельца, ни экземпляров.', 'Katra vietne redz vienu saiti: ne īpašnieku, ne instances.'),
    still: x('Motion is off, as your system asks.', 'Движение выключено, как просит ваша система.', 'Kustība ir izslēgta, kā lūdz jūsu sistēma.'),
    // The switch shows three of the four connections; the fourth is the deal of the next example.
    fourth: x('The fourth, Linnet Air, is in the next example.', 'Четвёртая связь, Linnet Air, в следующем примере.', 'Ceturtais savienojums, Linnet Air, ir nākamajā piemērā.'),
    receipt: {
      title: x('Watch a deal change', 'Измените сделку', 'Mainiet darījumu'),
      lead: x('Raise the fee after approval.', 'Повысьте сбор после одобрения.', 'Paaugstiniet nodevu pēc apstiprināšanas.'),
      more: x('Open the playground', 'Открыть симулятор', 'Atvērt simulatoru'),
      text: x('Read it as text', 'Прочитать текстом', 'Lasīt kā tekstu'),
      fixed: x('The fee was raised after approval.', 'Сбор повышен после одобрения.', 'Nodeva paaugstināta pēc apstiprināšanas.'),
    },
    how: {
      title: x('How it works', 'Как это работает', 'Kā tas darbojas'),
      rows: [
        [x('Register', 'Регистрация', 'Reģistrācija'), x('One identity and one passport', 'Одна идентичность и один паспорт', 'Viena identitāte un viena pase')],
        [x('Connect', 'Подключение', 'Savienošana'), x('Each service sees only its local link', 'Каждый сервис видит только свою локальную связь', 'Katrs pakalpojums redz tikai savu vietējo saiti')],
        [x('Agree', 'Согласие', 'Vienošanās'), x('Terms are fixed before any action', 'Условия фиксируются до любого действия', 'Nosacījumi tiek fiksēti pirms jebkuras darbības')],
        [x('Verify', 'Проверка', 'Pārbaude'), x('A signed receipt, checked on your device', 'Подписанная квитанция проверяется на вашем устройстве', 'Parakstīta kvīts tiek pārbaudīta jūsu ierīcē')],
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
        [x('Guarantees', 'Гарантии', 'Garantijas'), x("No stronger than the service's API allows", 'Не сильнее, чем позволяет API самого сервиса', 'Ne stiprākas, kā ļauj paša pakalpojuma API')],
        [x('Speed', 'Скорость', 'Ātrums'), x('Not measured yet', 'Пока не измерена', 'Vēl nav mērīts')],
        [x('Releases', 'Выпуски', 'Laidieni'), x('None yet', 'Пока нет', 'Vēl nav')],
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
