// Self-host, cloud, releases, the support policy, the status page and the pages shown when something is missing or down.
// No release and no cloud exist yet: the states that say so are the true ones, the others show the page once they do.
import { REPOSITORY, type Locale } from '../../system/shared/fixture';
import { PAGES, to } from '../routes';
import { facts, type Block, type Build, type Cell, type Link, type Listed, type Row, type Section } from '../spec';

const go = (locale: Locale, id: keyof typeof PAGES, text: string, kind?: Link['kind']): Link => ({ text, href: to(locale, PAGES[id].pair), kind });
const rows = (list: Cell[][]): Row[] => list.map((cells) => ({ cells }));

const SELF = {
  en: { title: 'Self-host', lead: 'Run PactLatch on your own machines. It needs no account with us and no cloud license.', quick: 'Quickstart', releases: 'Releases', none: 'No release is published yet. Commands in the docs are examples.', pick: 'Pick an install', caption: 'Ways to install', head: ['Install', 'For', 'Needs'], installs: [['Compose', 'One host, or your laptop', 'Docker'], ['systemd', 'A host without containers', 'A reverse proxy'], ['Helm', 'Several replicas', 'Kubernetes, an external database'], ['Air-gapped', 'No outbound network', 'Offline packages']], differs: { title: 'What you operate', rows: [['Database', 'PostgreSQL, MySQL or MariaDB'], ['Upgrades', 'One migration job with one owner'], ['Secrets', 'From protected files or a KMS'], ['Telemetry', 'Off by default']] } as Listed },
  ru: { title: 'Своя установка', lead: 'Запустите PactLatch на своих машинах. Не нужны ни учётная запись у нас, ни облачная лицензия.', quick: 'Быстрый старт', releases: 'Выпуски', none: 'Выпусков пока нет. Команды в документации — примеры.', pick: 'Выберите установку', caption: 'Способы установки', head: ['Установка', 'Для чего', 'Что нужно'], installs: [['Compose', 'Один хост или ноутбук', 'Docker'], ['systemd', 'Хост без контейнеров', 'Обратный прокси'], ['Helm', 'Несколько реплик', 'Kubernetes, внешняя база данных'], ['Без сети', 'Нет исходящих соединений', 'Офлайн-пакеты']], differs: { title: 'Что вы обслуживаете', rows: [['База данных', 'PostgreSQL, MySQL или MariaDB'], ['Обновления', 'Одна миграционная задача с одним владельцем'], ['Секреты', 'Из защищённых файлов или KMS'], ['Телеметрия', 'Выключена по умолчанию']] } as Listed },
  lv: { title: 'Savs serveris', lead: 'Darbiniet PactLatch uz savām mašīnām. Nav vajadzīgs ne konts pie mums, ne mākoņa licence.', quick: 'Ātrais sākums', releases: 'Laidieni', none: 'Laidienu vēl nav. Komandas dokumentācijā ir piemēri.', pick: 'Izvēlieties instalāciju', caption: 'Instalēšanas veidi', head: ['Instalācija', 'Kam', 'Kas vajadzīgs'], installs: [['Compose', 'Viens resursdators vai klēpjdators', 'Docker'], ['systemd', 'Resursdators bez konteineriem', 'Reversais starpniekserveris'], ['Helm', 'Vairākas replikas', 'Kubernetes, ārēja datubāze'], ['Bez tīkla', 'Nav izejošo savienojumu', 'Bezsaistes pakotnes']], differs: { title: 'Ko jūs uzturat', rows: [['Datubāze', 'PostgreSQL, MySQL vai MariaDB'], ['Atjauninājumi', 'Viens migrācijas darbs ar vienu īpašnieku'], ['Noslēpumi', 'No aizsargātiem failiem vai KMS'], ['Telemetrija', 'Pēc noklusējuma izslēgta']] } as Listed },
};
export const selfhost: Build = (_, locale) => {
  const t = SELF[locale];
  return { title: t.title, lead: t.lead, acts: [go(locale, 'quickstart', t.quick), go(locale, 'releases', t.releases)], more: [{ kind: 'notice', text: t.none }], sections: [{ id: 'pick', title: t.pick, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: rows(t.installs) }] }, facts('differs', t.differs)] };
};

const CLOUD = {
  en: { title: 'Cloud', lead: 'The same code, run for you. Decisions stay yours.', off: 'The managed cloud is not launched. The same code is open and can be self-hosted.', self: 'Self-host', status: 'Status', parts: [{ title: 'What the cloud receives', rows: [['Passports and connections', 'To run sign-in'], ['Terms and receipts', 'To check and to sign'], ['Diagnostics', 'Only what you release']] }, { title: 'What stays with you', rows: [['Decisions', 'An agent or a cloud never approves for you'], ['Export', 'Your whole organisation, in a file'], ['Leaving', 'Issued receipts stay verifiable']] }, { title: 'What is not here', rows: [['Pricing', 'Not published'], ['Staff access', 'Only by your temporary grant, audited'], ['Billing inside self-host', 'None']] }] as Listed[], now: { title: 'What is true now', rows: [['Managed cloud', { text: 'Not available', tone: 'over' }], ['Sign-up or waiting list', 'None'], ['Self-hosting', 'Needs no cloud license'], ['Status page', 'Reports nothing until a cloud exists']] } as Listed },
  ru: { title: 'Облако', lead: 'Тот же код, который ведём мы. Решения остаются вашими.', off: 'Управляемое облако не запущено. Тот же код открыт, его можно установить у себя.', self: 'Своя установка', status: 'Состояние', parts: [{ title: 'Что получает облако', rows: [['Паспорта и подключения', 'Чтобы работал вход'], ['Условия и квитанции', 'Чтобы проверять и подписывать'], ['Диагностику', 'Только то, что вы открыли']] }, { title: 'Что остаётся у вас', rows: [['Решения', 'Ни агент, ни облако не одобряют за вас'], ['Экспорт', 'Вся организация одним файлом'], ['Уход', 'Выданные квитанции остаются проверяемыми']] }, { title: 'Чего здесь нет', rows: [['Цены', 'Не опубликованы'], ['Доступ сотрудников', 'Только по вашей временной выдаче, с аудитом'], ['Биллинг в своей установке', 'Отсутствует']] }] as Listed[], now: { title: 'Что верно сейчас', rows: [['Управляемое облако', { text: 'Недоступно', tone: 'over' }], ['Регистрация или лист ожидания', 'Нет'], ['Своя установка', 'Не требует облачной лицензии'], ['Страница состояния', 'Ничего не сообщает, пока облака нет']] } as Listed },
  lv: { title: 'Mākonis', lead: 'Tas pats kods, ko darbinām mēs. Lēmumi paliek jūsu.', off: 'Pārvaldītais mākonis nav palaists. Tas pats kods ir atvērts, un to var darbināt pašu serverī.', self: 'Savs serveris', status: 'Statuss', parts: [{ title: 'Ko saņem mākonis', rows: [['Pases un savienojumus', 'Lai darbotos pierakstīšanās'], ['Nosacījumus un kvītis', 'Lai pārbaudītu un parakstītu'], ['Diagnostiku', 'Tikai to, ko atļaujat']] }, { title: 'Kas paliek pie jums', rows: [['Lēmumi', 'Ne aģents, ne mākonis neapstiprina jūsu vietā'], ['Eksports', 'Visa organizācija vienā failā'], ['Aiziešana', 'Izdotās kvītis paliek pārbaudāmas']] }, { title: 'Kā šeit nav', rows: [['Cenas', 'Nav publicētas'], ['Darbinieku piekļuve', 'Tikai ar jūsu pagaidu atļauju, ar auditu'], ['Norēķini savā serverī', 'Nav']] }] as Listed[], now: { title: 'Kas ir patiess tagad', rows: [['Pārvaldītais mākonis', { text: 'Nav pieejams', tone: 'over' }], ['Reģistrācija vai gaidīšanas saraksts', 'Nav'], ['Savs serveris', 'Neprasa mākoņa licenci'], ['Statusa lapa', 'Neko neziņo, kamēr mākoņa nav']] } as Listed },
};
export const cloud: Build = (state, locale) => {
  const t = CLOUD[locale];
  const self = go(locale, 'selfhost', t.self);
  if (state === 'not-available') return { title: t.title, lead: t.off, acts: [self], sections: [facts('now', t.now)] };
  return { title: t.title, lead: t.lead, acts: [{ ...self, kind: 'quiet' }, go(locale, 'status', t.status)], sections: t.parts.map((part, n) => facts(`part-${n + 1}`, part)) };
};

const REL = {
  en: {
    title: 'Releases', lead: 'Every release with its downloads, signatures, checksums and changelog.', feed: 'Release feed (RSS)', policy: 'Support policy', self: 'Self-host', repo: 'Open the repository', sim: 'Demonstration releases. No release is published yet.',
    list: 'Releases', caption: 'Releases, newest first', head: ['Version', 'Released', 'Support'], supported: 'Supported', security: 'Security fixes only', ended: 'Ended',
    ships: { title: 'What each one ships', rows: [['Downloads', 'Archives and container images'], ['Signatures', 'One for every artifact'], ['Checksums', 'SHA-256, in one file'], ['Changelog', 'What changed, what to migrate']] } as Listed,
    proven: 'Proven compatible', provenCaption: 'What each release was proven with', provenHead: ['Version', 'Proven with', 'Valid until'], provenRows: [['2.1.0', 'WordPress 6.7, MariaDB 11.4', '3 Feb 2027'], ['2.0.4', 'WordPress 6.6, MariaDB 11.4', 'Expired'], ['1.9.2', 'Nothing current', 'Expired']], matrix: 'Open the compatibility matrix',
    one: 'Release 2.1.0', oneLead: 'Released 3 Nov 2026. Supported with all fixes.', all: 'All releases', artifacts: 'Artifacts', artCaption: 'Files of release 2.1.0', artHead: ['File', 'Kind', 'SHA-256, first bytes'], arts: [['pactlatch-2.1.0-linux-amd64.tar.gz', 'Archive', '9f2c41d8'], ['pactlatch-2.1.0.sbom.json', 'SBOM', '51b07ae3'], ['SHA256SUMS', 'Checksums', 'Signed']],
    verify: { title: 'Verify before you install', lead: 'Three checks, in this order.' }, verifyLabel: 'Checksum check', steps: [['Signature', 'Made with a key the project published'], ['Provenance', 'Names this repository and one commit']] as [string, string][],
    limits: { title: 'Known limits', rows: [['WHMCS', 'Contract tests only'], ['Hosts with no readback', 'L4 is not offered'], ['Evidence', 'In the compatibility registry']] } as Listed,
    none: 'No release is published yet. The main branch is not a release.', until: { title: 'Until the first release', rows: [['Build', 'From source, at a commit you choose'], ['Checksums and signatures', 'Arrive with the first release'], ['Feed', 'Empty'], ['Compatibility', 'Nothing is proven yet']] } as Listed,
  },
  ru: {
    title: 'Выпуски', lead: 'Каждый выпуск с загрузками, подписями, контрольными суммами и журналом изменений.', feed: 'Лента выпусков (RSS)', policy: 'Сроки поддержки', self: 'Своя установка', repo: 'Открыть репозиторий', sim: 'Демонстрационные выпуски. Настоящих выпусков пока нет.',
    list: 'Выпуски', caption: 'Выпуски, сначала новые', head: ['Версия', 'Дата', 'Поддержка'], supported: 'Поддерживается', security: 'Только исправления безопасности', ended: 'Завершена',
    ships: { title: 'Что входит в каждый', rows: [['Загрузки', 'Архивы и образы контейнеров'], ['Подписи', 'Для каждого артефакта'], ['Контрольные суммы', 'SHA-256, одним файлом'], ['Журнал изменений', 'Что изменилось и что мигрировать']] } as Listed,
    proven: 'Доказанная совместимость', provenCaption: 'С чем проверен каждый выпуск', provenHead: ['Версия', 'Проверено с', 'Действует до'], provenRows: [['2.1.0', 'WordPress 6.7, MariaDB 11.4', '3 февраля 2027'], ['2.0.4', 'WordPress 6.6, MariaDB 11.4', 'Истекло'], ['1.9.2', 'Нет действующих', 'Истекло']], matrix: 'Открыть матрицу совместимости',
    one: 'Выпуск 2.1.0', oneLead: 'Выпущен 3 ноября 2026. Получает все исправления.', all: 'Все выпуски', artifacts: 'Артефакты', artCaption: 'Файлы выпуска 2.1.0', artHead: ['Файл', 'Тип', 'SHA-256, первые байты'], arts: [['pactlatch-2.1.0-linux-amd64.tar.gz', 'Архив', '9f2c41d8'], ['pactlatch-2.1.0.sbom.json', 'SBOM', '51b07ae3'], ['SHA256SUMS', 'Контрольные суммы', 'Подписан']],
    verify: { title: 'Проверьте перед установкой', lead: 'Три проверки, в этом порядке.' }, verifyLabel: 'Проверка контрольной суммы', steps: [['Подпись', 'Сделана ключом, который опубликовал проект'], ['Происхождение', 'Называет этот репозиторий и один коммит']] as [string, string][],
    limits: { title: 'Известные ограничения', rows: [['WHMCS', 'Только контрактные тесты'], ['Хосты без обратного чтения', 'L4 не предлагается'], ['Доказательства', 'В реестре совместимости']] } as Listed,
    none: 'Выпусков пока нет. Ветка main — не выпуск.', until: { title: 'До первого выпуска', rows: [['Сборка', 'Из исходного кода, с выбранного коммита'], ['Суммы и подписи', 'Появятся с первым выпуском'], ['Лента', 'Пуста'], ['Совместимость', 'Пока ничего не доказано']] } as Listed,
  },
  lv: {
    title: 'Laidieni', lead: 'Katrs laidiens ar lejupielādēm, parakstiem, kontrolsummām un izmaiņu žurnālu.', feed: 'Laidienu plūsma (RSS)', policy: 'Atbalsta termiņi', self: 'Savs serveris', repo: 'Atvērt repozitoriju', sim: 'Demonstrācijas laidieni. Īstu laidienu vēl nav.',
    list: 'Laidieni', caption: 'Laidieni, jaunākie vispirms', head: ['Versija', 'Datums', 'Atbalsts'], supported: 'Atbalstīts', security: 'Tikai drošības labojumi', ended: 'Beidzies',
    ships: { title: 'Kas ir katrā', rows: [['Lejupielādes', 'Arhīvi un konteineru attēli'], ['Paraksti', 'Katram artefaktam'], ['Kontrolsummas', 'SHA-256, vienā failā'], ['Izmaiņu žurnāls', 'Kas mainījies un kas jāmigrē']] } as Listed,
    proven: 'Pierādīta saderība', provenCaption: 'Ar ko pārbaudīts katrs laidiens', provenHead: ['Versija', 'Pārbaudīts ar', 'Derīgs līdz'], provenRows: [['2.1.0', 'WordPress 6.7, MariaDB 11.4', '2027. gada 3. februārim'], ['2.0.4', 'WordPress 6.6, MariaDB 11.4', 'Beidzies'], ['1.9.2', 'Nav spēkā esošu', 'Beidzies']], matrix: 'Atvērt saderības matricu',
    one: 'Laidiens 2.1.0', oneLead: 'Izlaists 2026. gada 3. novembrī. Saņem visus labojumus.', all: 'Visi laidieni', artifacts: 'Artefakti', artCaption: 'Laidiena 2.1.0 faili', artHead: ['Fails', 'Veids', 'SHA-256, pirmie baiti'], arts: [['pactlatch-2.1.0-linux-amd64.tar.gz', 'Arhīvs', '9f2c41d8'], ['pactlatch-2.1.0.sbom.json', 'SBOM', '51b07ae3'], ['SHA256SUMS', 'Kontrolsummas', 'Parakstīts']],
    verify: { title: 'Pārbaudiet pirms instalēšanas', lead: 'Trīs pārbaudes šādā secībā.' }, verifyLabel: 'Kontrolsummas pārbaude', steps: [['Paraksts', 'Veikts ar projekta publicētu atslēgu'], ['Izcelsme', 'Nosauc šo repozitoriju un vienu komitu']] as [string, string][],
    limits: { title: 'Zināmie ierobežojumi', rows: [['WHMCS', 'Tikai līguma testi'], ['Resursdatori bez nolasīšanas', 'L4 netiek piedāvāts'], ['Pierādījumi', 'Saderības reģistrā']] } as Listed,
    none: 'Laidienu vēl nav. Zars main nav laidiens.', until: { title: 'Līdz pirmajam laidienam', rows: [['Būvēšana', 'No pirmkoda, no jūsu izvēlēta komita'], ['Summas un paraksti', 'Būs ar pirmo laidienu'], ['Plūsma', 'Tukša'], ['Saderība', 'Vēl nekas nav pierādīts']] } as Listed,
  },
};
const DATES = { en: ['3 Nov 2026', '12 Sep 2026', '2 Jun 2026'], ru: ['3 ноября 2026', '12 сентября 2026', '2 июня 2026'], lv: ['03.11.2026.', '12.09.2026.', '02.06.2026.'] };
export const releases: Build = (state, locale) => {
  const t = REL[locale];
  const sim: Block = { kind: 'text', text: t.sim, sim: true };
  const list = to(locale, 'D02-RELEASES/list');
  if (state === 'none') return { title: t.title, lead: t.none, acts: [go(locale, 'selfhost', t.self, 'quiet'), { text: t.repo, href: REPOSITORY }], sections: [facts('until', t.until)] };
  if (state === 'detail')
    return {
      title: t.one,
      lead: t.oneLead,
      acts: [{ text: t.all, href: list, kind: 'quiet' }, go(locale, 'policy', t.policy)],
      sections: [
        { id: 'artifacts', title: t.artifacts, blocks: [{ kind: 'table', caption: t.artCaption, head: t.artHead, rows: t.arts.map(([file, kind, sum]) => ({ cells: [{ text: file, code: true }, kind, { text: sum, code: sum.length === 8 }] })) }, sim] },
        { id: 'verify', title: t.verify.title, lead: t.verify.lead, blocks: [{ kind: 'code', label: t.verifyLabel, text: 'sha256sum --check SHA256SUMS' }, { kind: 'facts', rows: t.steps }, sim] },
        facts('limits', t.limits),
      ],
    };
  const versions = ['2.1.0', '2.0.4', '1.9.2'];
  const support: Cell[] = [{ text: t.supported, tone: 'held' }, { text: t.security, tone: 'open' }, { text: t.ended, tone: 'over' }];
  const table: Section = { id: 'list', title: t.list, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: versions.map((version, n) => ({ cells: [n ? version : { text: version, href: to(locale, 'D02-RELEASES/detail') }, DATES[locale][n], support[n]] })) }, sim] };
  const proven: Section = { id: 'proven', title: t.proven, blocks: [{ kind: 'table', caption: t.provenCaption, head: t.provenHead, rows: rows(t.provenRows) }, { kind: 'acts', links: [{ text: t.matrix, href: to(locale, 'D03-COMPATIBILITY/matrix') }] }, sim] };
  return { title: t.title, lead: t.lead, acts: [{ text: t.feed, href: '/feeds/releases.xml', kind: 'quiet' }, go(locale, 'policy', t.policy)], sections: state === 'compatibility-summary' ? [proven, table] : [table, facts('ships', t.ships)] };
};

const POLICY = {
  en: { title: 'Support policy', lead: 'Which versions get fixes, and until when.', none: 'Nothing is released yet, so no version is supported yet.', releases: 'Releases', versions: 'Supported versions', caption: 'Versions and their support', head: ['Version', 'Updates', 'Support ends'], list: [['2.1', 'All fixes', 'Not announced'], ['2.0', 'Security fixes', '2 May 2027'], ['1.9', 'None', 'Ended 2 Dec 2026']], sim: 'Demonstration versions and dates.', rules: { title: 'The rules', rows: [['Versions', 'Semantic versioning'], ['During a transition', 'The current and the previous API both work'], ['End of support', 'Announced at least 180 days ahead'], ['Urgent suspension', 'With the reason and a safe path']] } as Listed },
  ru: { title: 'Сроки поддержки', lead: 'Какие версии получают исправления и до какого срока.', none: 'Выпусков пока нет, поэтому ни одна версия ещё не поддерживается.', releases: 'Выпуски', versions: 'Поддерживаемые версии', caption: 'Версии и их поддержка', head: ['Версия', 'Обновления', 'Конец поддержки'], list: [['2.1', 'Все исправления', 'Не объявлен'], ['2.0', 'Исправления безопасности', '2 мая 2027'], ['1.9', 'Нет', 'Завершена 2 декабря 2026']], sim: 'Демонстрационные версии и даты.', rules: { title: 'Правила', rows: [['Версии', 'Семантическое версионирование'], ['Во время перехода', 'Работают текущий и предыдущий API'], ['Конец поддержки', 'Объявляется минимум за 180 дней'], ['Срочная приостановка', 'С причиной и безопасным путём']] } as Listed },
  lv: { title: 'Atbalsta termiņi', lead: 'Kuras versijas saņem labojumus un līdz kuram laikam.', none: 'Laidienu vēl nav, tāpēc neviena versija vēl netiek atbalstīta.', releases: 'Laidieni', versions: 'Atbalstītās versijas', caption: 'Versijas un to atbalsts', head: ['Versija', 'Atjauninājumi', 'Atbalsta beigas'], list: [['2.1', 'Visi labojumi', 'Nav paziņots'], ['2.0', 'Drošības labojumi', '2027. gada 2. maijā'], ['1.9', 'Nav', 'Beidzies 2026. gada 2. decembrī']], sim: 'Demonstrācijas versijas un datumi.', rules: { title: 'Noteikumi', rows: [['Versijas', 'Semantiskā versiju numerācija'], ['Pārejas laikā', 'Darbojas gan pašreizējais, gan iepriekšējais API'], ['Atbalsta beigas', 'Paziņo vismaz 180 dienas iepriekš'], ['Steidzama apturēšana', 'Ar iemeslu un drošu ceļu']] } as Listed },
};
export const policy: Build = (state, locale) => {
  const t = POLICY[locale];
  const acts = [go(locale, 'releases', t.releases, 'quiet')];
  if (state === 'none-released') return { title: t.title, lead: t.none, acts, sections: [facts('rules', t.rules)] };
  return { title: t.title, lead: t.lead, acts, sections: [{ id: 'versions', title: t.versions, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: rows(t.list) }, { kind: 'text', text: t.sim, sim: true }] }, facts('rules', t.rules)] };
};

const STATUS = {
  en: {
    title: 'Status', self: 'Self-host', retry: 'Try again', refresh: 'Refresh', checks: 'Checks', caption: 'Checks of the managed cloud', head: ['Check', 'Result', 'Last run'], sim: 'Demonstration checks. No managed cloud is deployed.',
    names: ['Agent sign-in', 'Operations', 'Receipt signing', 'Delivery'], pass: 'Passing', fail: 'Failing', unknown: 'Not loaded', old: 'Not current', at: '14:10 EET', late: '13:23 EET',
    leads: { operational: 'All checks pass. Last checked 28 Dec 2026, 14:10 EET.', degraded: 'Delivery confirmations are late. Nothing is lost.', incident: 'An incident is open. Updates are posted here in text.', empty: 'No managed cloud is deployed, so nothing is reported here.', loading: 'Loading the latest checks.', partial: 'Some checks did not load. The rest is current.', stale: 'The last check is 47 minutes old. It is shown as not current.', error: 'The checks could not be loaded. Nothing was changed.', offline: 'You are offline. This is what was loaded at 14:10 EET.' },
    incident: 'Incident', updates: [{ time: '28 Dec 2026, 14:10 EET', who: 'Monitoring', what: 'Delivery confirmations are still late. New operations are accepted.' }, { time: '28 Dec 2026, 13:40 EET', who: 'On call', what: 'One delivery worker is isolated. Queued receipts are being sent.' }, { time: '28 Dec 2026, 13:22 EET', who: 'Monitoring', what: 'Oldest waiting confirmation is over 60 seconds.' }],
    will: { title: 'What this page will show', rows: [['Checks', 'Run from outside the service'], ['Incidents', 'Dated updates, in text'], ['Your own install', 'Has its own health page']] } as Listed,
    busy: 'Checks are loading.', partialNote: 'Delivery checks did not load.', staleNote: 'Older than the 5 minute limit.', errorNote: 'Trace ID st-4f2a91', offlineNote: 'Nothing is requested until the connection returns.',
  },
  ru: {
    title: 'Состояние', self: 'Своя установка', retry: 'Повторить', refresh: 'Обновить', checks: 'Проверки', caption: 'Проверки управляемого облака', head: ['Проверка', 'Результат', 'Последний запуск'], sim: 'Демонстрационные проверки. Управляемое облако не развёрнуто.',
    names: ['Вход агента', 'Операции', 'Подпись квитанций', 'Доставка'], pass: 'Проходит', fail: 'Не проходит', unknown: 'Не загружено', old: 'Неактуально', at: '14:10 EET', late: '13:23 EET',
    leads: { operational: 'Все проверки проходят. Последняя проверка 28 декабря 2026, 14:10 EET.', degraded: 'Подтверждения доставки запаздывают. Ничего не потеряно.', incident: 'Открыт инцидент. Обновления публикуются здесь текстом.', empty: 'Управляемое облако не развёрнуто, поэтому здесь ничего не сообщается.', loading: 'Загружаются последние проверки.', partial: 'Часть проверок не загрузилась. Остальное актуально.', stale: 'Последней проверке 47 минут. Она показана как неактуальная.', error: 'Проверки не удалось загрузить. Ничего не изменено.', offline: 'Нет сети. Показано то, что загружено в 14:10 EET.' },
    incident: 'Инцидент', updates: [{ time: '28 декабря 2026, 14:10 EET', who: 'Мониторинг', what: 'Подтверждения доставки всё ещё запаздывают. Новые операции принимаются.' }, { time: '28 декабря 2026, 13:40 EET', who: 'Дежурный', what: 'Один обработчик доставки изолирован. Квитанции из очереди отправляются.' }, { time: '28 декабря 2026, 13:22 EET', who: 'Мониторинг', what: 'Старейшее ожидающее подтверждение старше 60 секунд.' }],
    will: { title: 'Что покажет эта страница', rows: [['Проверки', 'Запускаются извне сервиса'], ['Инциденты', 'Датированные обновления текстом'], ['Ваша установка', 'Имеет свою страницу здоровья']] } as Listed,
    busy: 'Проверки загружаются.', partialNote: 'Проверки доставки не загрузились.', staleNote: 'Старше предела в 5 минут.', errorNote: 'Идентификатор трассы st-4f2a91', offlineNote: 'Ничего не запрашивается, пока связь не вернётся.',
  },
  lv: {
    title: 'Statuss', self: 'Savs serveris', retry: 'Mēģināt vēlreiz', refresh: 'Atsvaidzināt', checks: 'Pārbaudes', caption: 'Pārvaldītā mākoņa pārbaudes', head: ['Pārbaude', 'Rezultāts', 'Pēdējā reize'], sim: 'Demonstrācijas pārbaudes. Pārvaldītais mākonis nav izvietots.',
    names: ['Aģenta pierakstīšanās', 'Operācijas', 'Kvīšu parakstīšana', 'Piegāde'], pass: 'Izdodas', fail: 'Neizdodas', unknown: 'Nav ielādēts', old: 'Nav aktuāls', at: '14:10 EET', late: '13:23 EET',
    leads: { operational: 'Visas pārbaudes izdodas. Pēdējā pārbaude 2026. gada 28. decembrī, 14:10 EET.', degraded: 'Piegādes apstiprinājumi kavējas. Nekas nav zaudēts.', incident: 'Ir atvērts incidents. Jaunumi tiek publicēti šeit tekstā.', empty: 'Pārvaldītais mākonis nav izvietots, tāpēc šeit nekas netiek ziņots.', loading: 'Ielādē jaunākās pārbaudes.', partial: 'Daļa pārbaužu neielādējās. Pārējais ir aktuāls.', stale: 'Pēdējā pārbaude ir 47 minūtes veca. Tā parādīta kā neaktuāla.', error: 'Pārbaudes neizdevās ielādēt. Nekas nav mainīts.', offline: 'Nav savienojuma. Redzams tas, kas ielādēts 14:10 EET.' },
    incident: 'Incidents', updates: [{ time: '2026. gada 28. decembrī, 14:10 EET', who: 'Uzraudzība', what: 'Piegādes apstiprinājumi joprojām kavējas. Jaunas operācijas tiek pieņemtas.' }, { time: '2026. gada 28. decembrī, 13:40 EET', who: 'Dežurants', what: 'Viens piegādes darbinieks ir izolēts. Rindā esošās kvītis tiek sūtītas.' }, { time: '2026. gada 28. decembrī, 13:22 EET', who: 'Uzraudzība', what: 'Vecākais gaidošais apstiprinājums ir vecāks par 60 sekundēm.' }],
    will: { title: 'Ko šī lapa rādīs', rows: [['Pārbaudes', 'Tiek veiktas no ārpuses'], ['Incidenti', 'Datēti jaunumi tekstā'], ['Jūsu instalācija', 'Tai ir sava veselības lapa']] } as Listed,
    busy: 'Pārbaudes tiek ielādētas.', partialNote: 'Piegādes pārbaudes neielādējās.', staleNote: 'Vecāks par 5 minūšu robežu.', errorNote: 'Trases ID st-4f2a91', offlineNote: 'Nekas netiek pieprasīts, kamēr savienojums neatgriežas.',
  },
};
export const status: Build = (state, locale) => {
  const t = STATUS[locale];
  const s = state as keyof typeof t.leads;
  const again: Link = { text: state === 'stale' ? t.refresh : t.retry, href: to(locale, 'D02-STATUS/operational'), kind: 'quiet' };
  const self = go(locale, 'selfhost', t.self, state === 'empty' ? 'quiet' : 'plain');
  const head = { title: t.title, lead: t.leads[s] };
  if (state === 'empty') return { ...head, acts: [self], sections: [facts('will', t.will)] };
  if (state === 'error') return { ...head, acts: [again, self], more: [{ kind: 'notice', alert: true, text: t.errorNote }], sections: [] };
  if (state === 'loading') return { ...head, acts: [self], sections: [{ id: 'checks', title: t.checks, blocks: [{ kind: 'busy', text: t.busy, rows: 6 }] }] };
  const failing = state === 'degraded' || state === 'incident';
  const result = (n: number): Cell => (n === 3 && failing ? { text: t.fail, tone: 'alert' } : n === 3 && state === 'partial' ? { text: t.unknown, tone: 'open' } : state === 'stale' || state === 'offline' ? { text: t.old, tone: 'over' } : { text: t.pass, tone: 'held' });
  const sim: Block = { kind: 'text', text: t.sim, sim: true };
  const table: Section = { id: 'checks', title: t.checks, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: t.names.map((name, n) => ({ cells: [name, result(n), n === 3 && state === 'partial' ? '' : state === 'stale' ? t.late : t.at] })) }, ...(state === 'incident' ? [] : [sim])] };
  const note = { partial: t.partialNote, stale: t.staleNote, offline: t.offlineNote }[state as string];
  const more: Block[] | undefined = note ? [{ kind: 'notice', alert: state !== 'offline', text: note }] : undefined;
  const sections = state === 'incident' ? [{ id: 'incident', title: t.incident, blocks: [sim, { kind: 'history', items: t.updates }] }, table] : [table];
  return { ...head, acts: note ? [again, self] : [self], more, sections };
};

const SIMPLE = {
  en: { offline: { title: 'You are offline', lead: 'Pages you opened before still work. So does checking a receipt.', retry: 'Try again', verify: 'Verify a receipt', works: { title: 'What still works', rows: [['Receipt check', 'On this device, as always'], ['Docs you opened', 'From the cache'], ['Everything else', 'Waits for the connection']] } as Listed }, missing: { title: 'Page not found', lead: 'The address may be old or mistyped. Search, or start from one of these.', home: 'Home', docs: 'Docs', search: 'Search' }, down: { title: 'Something failed on our side', lead: 'Nothing you sent was lost. Try again, or look at the status page.', retry: 'Try again', status: 'Status' } },
  ru: { offline: { title: 'Нет сети', lead: 'Открытые ранее страницы работают. Проверка квитанции тоже.', retry: 'Повторить', verify: 'Проверить квитанцию', works: { title: 'Что продолжает работать', rows: [['Проверка квитанции', 'На этом устройстве, как всегда'], ['Открытая документация', 'Из кеша'], ['Всё остальное', 'Ждёт соединения']] } as Listed }, missing: { title: 'Страница не найдена', lead: 'Адрес мог устареть или содержать опечатку. Воспользуйтесь поиском или начните отсюда.', home: 'Главная', docs: 'Документация', search: 'Поиск' }, down: { title: 'Сбой на нашей стороне', lead: 'Ничего из отправленного вами не потеряно. Повторите или откройте страницу состояния.', retry: 'Повторить', status: 'Состояние' } },
  lv: { offline: { title: 'Nav savienojuma', lead: 'Iepriekš atvērtās lapas darbojas. Kvīts pārbaude arī.', retry: 'Mēģināt vēlreiz', verify: 'Pārbaudīt kvīti', works: { title: 'Kas joprojām darbojas', rows: [['Kvīts pārbaude', 'Šajā ierīcē, kā vienmēr'], ['Atvērtā dokumentācija', 'No kešatmiņas'], ['Viss pārējais', 'Gaida savienojumu']] } as Listed }, missing: { title: 'Lapa nav atrasta', lead: 'Adrese var būt novecojusi vai kļūdaini ierakstīta. Meklējiet vai sāciet no šīm lapām.', home: 'Sākums', docs: 'Dokumentācija', search: 'Meklēt' }, down: { title: 'Kļūme mūsu pusē', lead: 'Nekas no jūsu nosūtītā nav zaudēts. Mēģiniet vēlreiz vai atveriet statusa lapu.', retry: 'Mēģināt vēlreiz', status: 'Statuss' } },
};
export const offline: Build = (_, locale) => {
  const t = SIMPLE[locale].offline;
  return { title: t.title, lead: t.lead, acts: [go(locale, 'home', t.retry, 'quiet'), { text: t.verify, href: to(locale, 'D03-VERIFY/offline') }], sections: [facts('works', t.works)] };
};
export const missing: Build = (_, locale) => {
  const t = SIMPLE[locale].missing;
  return { title: t.title, lead: t.lead, acts: [go(locale, 'home', t.home, 'quiet'), go(locale, 'docs', t.docs), { text: t.search, href: '#search' }], sections: [] };
};
export const down: Build = (_, locale) => {
  const t = SIMPLE[locale].down;
  return { title: t.title, lead: t.lead, acts: [go(locale, 'home', t.retry, 'quiet'), go(locale, 'status', t.status)], sections: [] };
};
