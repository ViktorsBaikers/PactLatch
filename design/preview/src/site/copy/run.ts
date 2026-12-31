// Self-host, cloud, releases, the support policy, the status page and the pages shown when something is missing or down.
// No release and no cloud exist yet: the states that say so are the true ones, the others show the page once they do.
import { REPOSITORY, type Locale } from '../../system/shared/fixture';
import { trace } from '../../app/copy/common';
import type { Draw, Figure, Ring } from '../figure';
import { PAGES, to } from '../routes';
import { CMS } from './catalog';
import { facts, type Block, type Build, type Cell, type Link, type Listed, type Row, type Section } from '../spec';

const go = (locale: Locale, id: keyof typeof PAGES, text: string, kind?: Link['kind']): Link => ({ text, href: to(locale, PAGES[id].pair), kind });
const rows = (list: Cell[][]): Row[] => list.map((cells) => ({ cells }));

const SELF = {
  en: { title: 'Self-host', lead: 'Run PactLatch on your own machines. It needs no account with us and no cloud license.', slip: 'The local demo. Your own install is yours to operate:', quick: 'Quickstart', releases: 'Releases', none: 'No release is published yet. Commands in the docs are examples.', pick: 'Pick an install', pickLead: 'Only the local demo runs today. The guides arrive with the first release.', caption: 'Ways to install', head: ['Install', 'For', 'Needs'], installs: [['Compose', 'One host, or your laptop', 'Docker'], ['systemd', 'A host without containers', 'A reverse proxy'], ['Helm', 'Several replicas', 'Kubernetes, an external database'], ['Air-gapped', 'No outbound network', 'Offline packages']], differs: [['Database', 'PostgreSQL, MySQL or MariaDB'], ['Upgrades', 'One migration job with one owner'], ['Secrets', 'From protected files or a KMS'], ['Telemetry', 'Off by default']] as Listed['rows'] },
  ru: { title: 'Своя установка', lead: 'Запустите PactLatch на своих машинах. Не нужны ни учётная запись у нас, ни облачная лицензия.', slip: 'Локальное демо. Свою установку обслуживаете вы:', quick: 'Быстрый старт', releases: 'Выпуски', none: 'Выпусков пока нет. Команды в документации — примеры.', pick: 'Выберите установку', pickLead: 'Сегодня запускается только локальное демо. Руководства появятся с первым выпуском.', caption: 'Способы установки', head: ['Установка', 'Для чего', 'Что нужно'], installs: [['Compose', 'Один хост или ноутбук', 'Docker'], ['systemd', 'Хост без контейнеров', 'Обратный прокси'], ['Helm', 'Несколько реплик', 'Kubernetes, внешняя база данных'], ['Без сети', 'Нет исходящих соединений', 'Офлайн-пакеты']], differs: [['База данных', 'PostgreSQL, MySQL или MariaDB'], ['Обновления', 'Одна миграционная задача с одним владельцем'], ['Секреты', 'Из защищённых файлов или KMS'], ['Телеметрия', 'Выключена по умолчанию']] as Listed['rows'] },
  lv: { title: 'Savs serveris', lead: 'Darbiniet PactLatch uz savām mašīnām. Nav vajadzīgs ne konts pie mums, ne mākoņa licence.', slip: 'Lokālais demo. Savu instalāciju uzturat jūs:', quick: 'Ātrais sākums', releases: 'Laidieni', none: 'Laidienu vēl nav. Komandas dokumentācijā ir piemēri.', pick: 'Izvēlieties instalāciju', pickLead: 'Šodien darbojas tikai lokālais demo. Ceļveži būs ar pirmo laidienu.', caption: 'Instalēšanas veidi', head: ['Instalācija', 'Kam', 'Kas vajadzīgs'], installs: [['Compose', 'Viens resursdators vai klēpjdators', 'Docker'], ['systemd', 'Resursdators bez konteineriem', 'Reversais starpniekserveris'], ['Helm', 'Vairākas replikas', 'Kubernetes, ārēja datubāze'], ['Bez tīkla', 'Nav izejošo savienojumu', 'Bezsaistes pakotnes']], differs: [['Datubāze', 'PostgreSQL, MySQL vai MariaDB'], ['Atjauninājumi', 'Viens migrācijas darbs ar vienu īpašnieku'], ['Noslēpumi', 'No aizsargātiem failiem vai KMS'], ['Telemetrija', 'Pēc noklusējuma izslēgta']] as Listed['rows'] },
};
export const selfhost: Draw = (_, locale) => {
  const t = SELF[locale];
  return { title: t.title, lead: t.lead, acts: [go(locale, 'quickstart', t.quick), go(locale, 'releases', t.releases)], object: { kind: 'record', name: 'docker compose up', code: true, sub: t.slip, rows: t.differs }, more: [{ kind: 'notice', text: t.none }], sections: [{ id: 'pick', title: t.pick, lead: t.pickLead, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: t.installs.map(([name, ...rest], n) => ({ cells: [n ? name : { text: name, href: to(locale, 'D03-QUICKSTART/steps') }, ...rest] })) }] }] };
};

const CLOUD = {
  en: { title: 'Cloud', lead: 'The managed cloud is not launched. This page says what it will receive and what stays with you.', off: 'The managed cloud is not launched. The same code is open and can be self-hosted.', self: 'Self-host', status: 'Status', rings: 'Three rings for what the cloud will receive. The lit core stays yours.', parts: [{ title: 'What the cloud will receive', rows: [['Passports and connections', 'To run sign-in'], ['Terms and receipts', 'To check and to sign'], ['Diagnostics', 'Only what you release']] }, { title: 'What stays with you', rows: [['Decisions', 'An agent or a cloud never approves for you'], ['Export', 'Your whole organization, in a file'], ['Leaving', 'Issued receipts stay verifiable']] }, { title: 'What is not here', rows: [['Pricing', 'Not published'], ['Staff access', 'Only by your temporary grant, audited'], ['Billing inside self-host', 'None']] }] as Listed[], now: { title: 'What is true now', rows: [['Managed cloud', { text: 'Not available', tone: 'over' }], ['Sign-up or waiting list', 'None'], ['Self-hosting', 'Needs no cloud license'], ['Status page', 'Reports nothing until a cloud exists']] } as Listed },
  ru: { title: 'Облако', lead: 'Управляемое облако не запущено. Здесь сказано, что оно будет получать и что останется у вас.', off: 'Управляемое облако не запущено. Тот же код открыт, его можно установить у себя.', self: 'Своя установка', status: 'Состояние', rings: 'Три кольца — то, что будет получать облако. Светящееся ядро остаётся вашим.', parts: [{ title: 'Что будет получать облако', rows: [['Паспорта и подключения', 'Чтобы работал вход'], ['Условия и квитанции', 'Чтобы проверять и подписывать'], ['Диагностику', 'Только то, что вы открыли']] }, { title: 'Что остаётся у вас', rows: [['Решения', 'Ни агент, ни облако не одобряют за вас'], ['Экспорт', 'Вся организация одним файлом'], ['Уход', 'Выданные квитанции остаются проверяемыми']] }, { title: 'Чего здесь нет', rows: [['Цены', 'Не опубликованы'], ['Доступ сотрудников', 'Только по вашей временной выдаче, с аудитом'], ['Биллинг в своей установке', 'Отсутствует']] }] as Listed[], now: { title: 'Что верно сейчас', rows: [['Управляемое облако', { text: 'Недоступно', tone: 'over' }], ['Регистрация или лист ожидания', 'Нет'], ['Своя установка', 'Не требует облачной лицензии'], ['Страница состояния', 'Ничего не сообщает, пока облака нет']] } as Listed },
  lv: { title: 'Mākonis', lead: 'Pārvaldītais mākonis nav palaists. Šeit teikts, ko tas saņems un kas paliks pie jums.', off: 'Pārvaldītais mākonis nav palaists. Tas pats kods ir atvērts, un to var darbināt pašu serverī.', self: 'Savs serveris', status: 'Statuss', rings: 'Trīs gredzeni ir tas, ko mākonis saņems. Izgaismotais kodols paliek jūsu.', parts: [{ title: 'Ko mākonis saņems', rows: [['Pases un savienojumus', 'Lai darbotos pierakstīšanās'], ['Nosacījumus un kvītis', 'Lai pārbaudītu un parakstītu'], ['Diagnostiku', 'Tikai to, ko atļaujat']] }, { title: 'Kas paliek pie jums', rows: [['Lēmumi', 'Ne aģents, ne mākonis neapstiprina jūsu vietā'], ['Eksports', 'Visa organizācija vienā failā'], ['Aiziešana', 'Izdotās kvītis paliek pārbaudāmas']] }, { title: 'Kā šeit nav', rows: [['Cenas', 'Nav publicētas'], ['Darbinieku piekļuve', 'Tikai ar jūsu pagaidu atļauju, ar auditu'], ['Norēķini savā serverī', 'Nav']] }] as Listed[], now: { title: 'Kas ir patiess tagad', rows: [['Pārvaldītais mākonis', { text: 'Nav pieejams', tone: 'over' }], ['Reģistrācija vai gaidīšanas saraksts', 'Nav'], ['Savs serveris', 'Neprasa mākoņa licenci'], ['Statusa lapa', 'Neko neziņo, kamēr mākoņa nav']] } as Listed },
};
export const cloud: Draw = (state, locale) => {
  const t = CLOUD[locale];
  const self = go(locale, 'selfhost', t.self);
  if (state === 'not-available') return { title: t.title, lead: t.off, acts: [self], object: { kind: 'rings', seal: 'brand', rings: ['asked', 'asked', 'asked', 'asked'], said: t.now.title, rows: t.now.rows }, sections: [] };
  // The object carries what the cloud will receive and the one thing it never does: decide.
  const [receives, stays, absent] = t.parts;
  return { title: t.title, lead: t.lead, acts: [{ ...self, kind: 'quiet' }, go(locale, 'status', t.status)], object: { kind: 'rings', seal: 'brand', rings: ['asked', 'asked', 'asked', 'on'], said: t.rings, rows: [...receives.rows, stays.rows[0]] }, sections: [facts('stays', { ...stays, rows: stays.rows.slice(1) }), facts('absent', absent)] };
};

const REL = {
  en: {
    title: 'Releases', lead: 'Every release with its downloads, signatures, checksums and changelog.', feed: 'Release feed (RSS)', policy: 'Support policy', self: 'Self-host', repo: 'Open the repository', sim: 'Demonstration releases. No release is published yet.',
    list: 'All versions', caption: 'Releases, newest first', head: ['Version', 'Released', 'Support'], supported: 'Supported', security: 'Security fixes only', ended: 'Ended',
    blank: 'The place of the first checksum',
    ships: [['Downloads', 'Archives and container images'], ['Signatures', 'One for every artifact'], ['Checksums', 'SHA-256, in one file'], ['Changelog', 'What changed, what to migrate']] as Listed['rows'],
    proven: 'Proven compatible', provenCaption: 'What each release was proven with', provenHead: ['Version', 'Proven with', 'Valid until'], provenRows: [['2.1.0', `${CMS} 6.7, MariaDB 11.4`, '1 Feb 2027'], ['2.0.4', `${CMS} 6.6, MySQL 8.4`, 'Expired'], ['1.9.2', 'Nothing current', 'Expired']], matrix: 'Open the compatibility matrix',
    one: 'Release 2.1.0', oneLead: 'A sample release dated 3 Nov 2026. Its files are not published.', all: 'All releases', artifacts: 'Artifacts', artCaption: 'Files of release 2.1.0', artHead: ['File', 'Kind', 'Published'], notYet: 'Not yet', arts: [['pactlatch-2.1.0-linux-amd64.tar.gz', 'Archive'], ['pactlatch-2.1.0.sbom.json', 'SBOM'], ['SHA256SUMS', 'Checksums']],
    verify: { title: 'Verify before you install', lead: 'Three checks, in this order.' }, verifyLabel: 'Checksum, provenance, SBOM', steps: [['Checksum', 'Matches the file you downloaded'], ['Signature', 'Made with a key the project published'], ['Provenance', 'Names this repository and one commit']] as [string, string][],
    limits: { title: 'Known limits', rows: [['Example Billing', 'Contract tests only'], ['Hosts with no readback', 'L4 is not offered'], ['Evidence', 'In the compatibility registry']] } as Listed,
    none: 'No release is published yet. The main branch is not a release.', until: [['Build', 'From source, at a commit you choose'], ['Checksums and signatures', 'Arrive with the first release'], ['Feed', 'Empty'], ['Compatibility', 'Nothing is proven yet']] as Listed['rows'],
  },
  ru: {
    title: 'Выпуски', lead: 'Каждый выпуск с загрузками, подписями, контрольными суммами и журналом изменений.', feed: 'Лента выпусков (RSS)', policy: 'Сроки поддержки', self: 'Своя установка', repo: 'Открыть репозиторий', sim: 'Демонстрационные выпуски. Настоящих выпусков пока нет.',
    list: 'Все версии', caption: 'Выпуски, сначала новые', head: ['Версия', 'Дата', 'Поддержка'], supported: 'Поддерживается', security: 'Только исправления безопасности', ended: 'Завершена',
    blank: 'Место первой контрольной суммы',
    ships: [['Загрузки', 'Архивы и образы контейнеров'], ['Подписи', 'Для каждого артефакта'], ['Контрольные суммы', 'SHA-256, одним файлом'], ['Журнал изменений', 'Что изменилось и что мигрировать']] as Listed['rows'],
    proven: 'Доказанная совместимость', provenCaption: 'С чем проверен каждый выпуск', provenHead: ['Версия', 'Проверено с', 'Действует до'], provenRows: [['2.1.0', `${CMS} 6.7, MariaDB 11.4`, '1 февраля 2027'], ['2.0.4', `${CMS} 6.6, MySQL 8.4`, 'Истекло'], ['1.9.2', 'Нет действующих', 'Истекло']], matrix: 'Открыть матрицу совместимости',
    one: 'Выпуск 2.1.0', oneLead: 'Пример выпуска от 3 ноября 2026. Его файлы не опубликованы.', all: 'Все выпуски', artifacts: 'Артефакты', artCaption: 'Файлы выпуска 2.1.0', artHead: ['Файл', 'Тип', 'Опубликован'], notYet: 'Пока нет', arts: [['pactlatch-2.1.0-linux-amd64.tar.gz', 'Архив'], ['pactlatch-2.1.0.sbom.json', 'SBOM'], ['SHA256SUMS', 'Контрольные суммы']],
    verify: { title: 'Проверьте перед установкой', lead: 'Три проверки, в этом порядке.' }, verifyLabel: 'Контрольная сумма, происхождение, SBOM', steps: [['Контрольная сумма', 'Совпадает с загруженным файлом'], ['Подпись', 'Сделана ключом, который опубликовал проект'], ['Происхождение', 'Называет этот репозиторий и один коммит']] as [string, string][],
    limits: { title: 'Известные ограничения', rows: [['Example Billing', 'Только контрактные тесты'], ['Хосты без обратного чтения', 'L4 не предлагается'], ['Доказательства', 'В реестре совместимости']] } as Listed,
    none: 'Выпусков пока нет. Ветка main — не выпуск.', until: [['Сборка', 'Из исходного кода, с выбранного коммита'], ['Суммы и подписи', 'Появятся с первым выпуском'], ['Лента', 'Пуста'], ['Совместимость', 'Пока ничего не доказано']] as Listed['rows'],
  },
  lv: {
    title: 'Laidieni', lead: 'Katrs laidiens ar lejupielādēm, parakstiem, kontrolsummām un izmaiņu žurnālu.', feed: 'Laidienu plūsma (RSS)', policy: 'Atbalsta termiņi', self: 'Savs serveris', repo: 'Atvērt repozitoriju', sim: 'Demonstrācijas laidieni. Īstu laidienu vēl nav.',
    list: 'Visas versijas', caption: 'Laidieni, jaunākie vispirms', head: ['Versija', 'Datums', 'Atbalsts'], supported: 'Atbalstīts', security: 'Tikai drošības labojumi', ended: 'Beidzies',
    blank: 'Pirmās kontrolsummas vieta',
    ships: [['Lejupielādes', 'Arhīvi un konteineru attēli'], ['Paraksti', 'Katram artefaktam'], ['Kontrolsummas', 'SHA-256, vienā failā'], ['Izmaiņu žurnāls', 'Kas mainījies un kas jāmigrē']] as Listed['rows'],
    proven: 'Pierādīta saderība', provenCaption: 'Ar ko pārbaudīts katrs laidiens', provenHead: ['Versija', 'Pārbaudīts ar', 'Derīgs līdz'], provenRows: [['2.1.0', `${CMS} 6.7, MariaDB 11.4`, '2027. gada 1. februārim'], ['2.0.4', `${CMS} 6.6, MySQL 8.4`, 'Beidzies'], ['1.9.2', 'Nav spēkā esošu', 'Beidzies']], matrix: 'Atvērt saderības matricu',
    one: 'Laidiens 2.1.0', oneLead: 'Laidiena paraugs ar 2026. gada 3. novembra datumu. Tā faili nav publicēti.', all: 'Visi laidieni', artifacts: 'Artefakti', artCaption: 'Laidiena 2.1.0 faili', artHead: ['Fails', 'Veids', 'Publicēts'], notYet: 'Vēl nav', arts: [['pactlatch-2.1.0-linux-amd64.tar.gz', 'Arhīvs'], ['pactlatch-2.1.0.sbom.json', 'SBOM'], ['SHA256SUMS', 'Kontrolsummas']],
    verify: { title: 'Pārbaudiet pirms instalēšanas', lead: 'Trīs pārbaudes šādā secībā.' }, verifyLabel: 'Kontrolsumma, izcelsme, SBOM', steps: [['Kontrolsumma', 'Sakrīt ar lejupielādēto failu'], ['Paraksts', 'Veikts ar projekta publicētu atslēgu'], ['Izcelsme', 'Nosauc šo repozitoriju un vienu komitu']] as [string, string][],
    limits: { title: 'Zināmie ierobežojumi', rows: [['Example Billing', 'Tikai līguma testi'], ['Resursdatori bez nolasīšanas', 'L4 netiek piedāvāts'], ['Pierādījumi', 'Saderības reģistrā']] } as Listed,
    none: 'Laidienu vēl nav. Zars main nav laidiens.', until: [['Būvēšana', 'No pirmkoda, no jūsu izvēlēta komita'], ['Summas un paraksti', 'Būs ar pirmo laidienu'], ['Plūsma', 'Tukša'], ['Saderība', 'Vēl nekas nav pierādīts']] as Listed['rows'],
  },
};
const DATES = { en: ['3 Nov 2026', '12 Sep 2026', '2 Jun 2026'], ru: ['3 ноября 2026', '12 сентября 2026', '2 июня 2026'], lv: ['2026. gada 3. novembrī', '2026. gada 12. septembrī', '2026. gada 2. jūnijā'] };
const ARCHIVE = 'pactlatch-2.1.0-linux-amd64.tar.gz';
const SUM = '9616ce6127ff3841403dffb280ade73d003099a6aa7b9ab23711c31f89132dd1';
export const releases: Draw = (state, locale) => {
  const t = REL[locale];
  const sim: Block = { kind: 'text', text: t.sim, sim: true };
  const list = to(locale, 'D02-RELEASES/list');
  const sheet = (part: Listed['rows']): Figure => ({ kind: 'record', name: 'PactLatch 2.1.0', serialName: `${ARCHIVE}, SHA-256`, serial: SUM, rows: part });
  if (state === 'none') return { title: t.title, lead: t.none, acts: [go(locale, 'selfhost', t.self, 'quiet'), { text: t.repo, href: REPOSITORY }], object: { kind: 'record', name: 'PactLatch', serialName: t.blank, serial: null, rows: t.until }, sections: [] };
  if (state === 'detail')
    return {
      title: t.one,
      lead: t.oneLead,
      acts: [{ text: t.all, href: list, kind: 'quiet' }, go(locale, 'policy', t.policy)],
      object: sheet(t.steps),
      more: [sim],
      sections: [
        { id: 'artifacts', title: t.artifacts, blocks: [{ kind: 'table', caption: t.artCaption, head: t.artHead, rows: t.arts.map(([file, kind]) => ({ cells: [{ text: file, code: true }, kind, { text: t.notYet, tone: 'open' }] })) }, { kind: 'code', label: 'SHA256SUMS', text: `${SUM}  ${ARCHIVE}\nf5099b2e6c0c0442c444c1cc0ecb5b6a21fea37fd72046d10ff9d530c61bb8e5  pactlatch-2.1.0.sbom.json` }] },
        { id: 'verify', title: t.verify.title, lead: t.verify.lead, blocks: [{ kind: 'code', label: t.verifyLabel, text: 'sha256sum --check SHA256SUMS\ngh attestation verify pactlatch-2.1.0-linux-amd64.tar.gz --repo ViktorsBaikers/PactLatch\ngh attestation verify pactlatch-2.1.0-linux-amd64.tar.gz --repo ViktorsBaikers/PactLatch --predicate-type https://spdx.dev/Document' }] },
        facts('limits', t.limits),
      ],
    };
  const versions = ['2.1.0', '2.0.4', '1.9.2'];
  const support: Cell[] = [{ text: t.supported, tone: 'held' }, { text: t.security, tone: 'open' }, { text: t.ended, tone: 'over' }];
  const table: Section = { id: 'list', title: t.list, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: versions.map((version, n) => ({ cells: [n ? version : { text: version, href: to(locale, 'D02-RELEASES/detail') }, DATES[locale][n], support[n]] })) }] };
  const proven: Section = { id: 'proven', title: t.proven, blocks: [{ kind: 'table', caption: t.provenCaption, head: t.provenHead, rows: rows(t.provenRows) }, { kind: 'acts', links: [{ text: t.matrix, href: to(locale, 'D03-COMPATIBILITY/matrix') }] }] };
  return { title: t.title, lead: t.lead, acts: [{ text: t.feed, href: '/feeds/releases.xml', kind: 'quiet' }, go(locale, 'policy', t.policy)], object: sheet(state === 'compatibility-summary' ? [[t.provenHead[1], t.provenRows[0][1]], [t.provenHead[2], t.provenRows[0][2]]] : t.ships), more: [sim], sections: state === 'compatibility-summary' ? [proven, table] : [table] };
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
  return { title: t.title, lead: t.lead, acts, more: [{ kind: 'text', text: t.sim, sim: true }], sections: [{ id: 'versions', title: t.versions, blocks: [{ kind: 'table', caption: t.caption, head: t.head, rows: rows(t.list) }] }, facts('rules', t.rules)] };
};

const STATUS = {
  en: {
    title: 'Status', self: 'Self-host', retry: 'Try again', refresh: 'Refresh', checks: 'Checks', rim: 'Checks, from the rim inward', sim: 'Demonstration checks. No managed cloud is deployed.',
    names: ['Agent sign-in', 'Operations', 'Receipt signing', 'Email delivery'], pass: 'Passing', partly: 'Partly affected', fail: 'Failing', unknown: 'Not loaded', old: 'Not current',
    leads: { operational: 'All checks pass. Last checked 29 Dec 2026, 14:10 EET.', degraded: 'Email delivery fails since 13:22 EET. Waiting messages are sent once it recovers.', incident: 'The database failed at 12:40 EET: one operation is blocked, email is late.', empty: 'No managed cloud is deployed, so nothing is reported here.', loading: 'Checks of the managed cloud, run from outside the service.', partial: 'Some checks did not load. The rest is current.', stale: 'The last check is 47 minutes old. It is shown as not current.', error: 'The checks could not be loaded. Nothing was changed.', offline: 'You are offline. This is what was loaded at 14:10 EET.' },
    incident: 'Incident of 29 Dec 2026', open: [['Since', '12:40 EET'], ['Next update by', '14:35 EET'], ['Affected', '1 operation: outcome unknown, blocked. Email notices: late since 13:58 EET'], ['What to do', 'Do not send an operation again: each keeps its result']] as [string, string][], latest: 'Updates', moved: { time: '14:10 EET', who: 'Engineer on duty', what: 'Same facts. Next update by 14:40.' }, updates: [{ time: '14:05 EET', who: 'Engineer on duty', what: 'Database failure contained. 1 operation still unknown and blocked. Email notices late.' }, { time: '13:35 EET', who: 'Engineer on duty', what: 'Those operations stay blocked until each is checked.' }, { time: '13:05 EET', who: 'Engineer on duty', what: 'The standby has served since 12:43. Operations of the gap are checked at their sources.' }],
    will: { title: 'What this page will show', rows: [['Checks', 'Run from outside the service'], ['Incidents', 'Dated updates, in text'], ['Your own install', 'Has its own health page']] } as Listed,
    busy: 'Checks are loading.', partialNote: 'Delivery checks did not load.', staleNote: 'Older than the 5 minute limit.', errorNote: 'Trace ID', offlineNote: 'Nothing is requested until the connection returns.',
  },
  ru: {
    title: 'Состояние', self: 'Своя установка', retry: 'Повторить', refresh: 'Обновить', checks: 'Проверки', rim: 'Проверки, от внешнего кольца внутрь', sim: 'Демонстрационные проверки. Управляемое облако не развёрнуто.',
    names: ['Вход агента', 'Операции', 'Подпись квитанций', 'Доставка писем'], pass: 'Проходит', partly: 'Затронуты частично', fail: 'Не проходит', unknown: 'Не загружено', old: 'Неактуально',
    leads: { operational: 'Все проверки проходят. Последняя проверка 29 декабря 2026, 14:10 EET.', degraded: 'Доставка писем не работает с 13:22 EET. Ожидающие письма уйдут, когда она восстановится.', incident: 'В 12:40 EET отказала база данных: одна операция заблокирована, уведомления по почте запаздывают.', empty: 'Управляемое облако не развёрнуто, поэтому здесь ничего не сообщается.', loading: 'Проверки управляемого облака, которые запускаются извне сервиса.', partial: 'Часть проверок не загрузилась. Остальное актуально.', stale: 'Последней проверке 47 минут. Она показана как неактуальная.', error: 'Проверки не удалось загрузить. Ничего не изменено.', offline: 'Нет сети. Показано то, что загружено в 14:10 EET.' },
    incident: 'Инцидент 29 декабря 2026', open: [['С какого времени', '12:40 EET'], ['Следующее обновление до', '14:35 EET'], ['Затронуто', '1 операция: исход неизвестен, заблокирована. Уведомления по почте: задерживаются с 13:58 EET'], ['Что делать', 'Не отправляйте операцию повторно: у каждой сохраняется результат']] as [string, string][], latest: 'Обновления', moved: { time: '14:10 EET', who: 'Дежурный инженер', what: 'Те же факты. Следующее обновление до 14:40.' }, updates: [{ time: '14:05 EET', who: 'Дежурный инженер', what: 'Отказ базы данных локализован. Исход 1 операции всё ещё неизвестен, она заблокирована. Письма задерживаются.' }, { time: '13:35 EET', who: 'Дежурный инженер', what: 'Эти операции заблокированы, пока каждая не сверена.' }, { time: '13:05 EET', who: 'Дежурный инженер', what: 'С 12:43 обслуживает резерв. Операции из промежутка сверяются с источниками.' }],
    will: { title: 'Что покажет эта страница', rows: [['Проверки', 'Запускаются извне сервиса'], ['Инциденты', 'Датированные обновления текстом'], ['Ваша установка', 'Имеет свою страницу здоровья']] } as Listed,
    busy: 'Проверки загружаются.', partialNote: 'Проверки доставки не загрузились.', staleNote: 'Старше предела в 5 минут.', errorNote: 'Идентификатор трассы', offlineNote: 'Ничего не запрашивается, пока связь не вернётся.',
  },
  lv: {
    title: 'Statuss', self: 'Savs serveris', retry: 'Mēģināt vēlreiz', refresh: 'Atsvaidzināt', checks: 'Pārbaudes', rim: 'Pārbaudes, no ārējā gredzena uz iekšu', sim: 'Demonstrācijas pārbaudes. Pārvaldītais mākonis nav izvietots.',
    names: ['Aģenta pierakstīšanās', 'Operācijas', 'Kvīšu parakstīšana', 'E-pasta piegāde'], pass: 'Izdodas', partly: 'Daļēji skartas', fail: 'Neizdodas', unknown: 'Nav ielādēts', old: 'Nav aktuāls',
    leads: { operational: 'Visas pārbaudes izdodas. Pēdējā pārbaude 2026. gada 29. decembrī, 14:10 EET.', degraded: 'E-\u2060pasta piegāde nedarbojas kopš 13:22 EET. Gaidošās vēstules tiks nosūtītas, kad tā atjaunosies.', incident: 'Plkst. 12:40 EET atteicās datubāze: viena operācija ir bloķēta, e-\u2060pasta paziņojumi kavējas.', empty: 'Pārvaldītais mākonis nav izvietots, tāpēc šeit nekas netiek ziņots.', loading: 'Pārvaldītā mākoņa pārbaudes, ko palaiž no ārpuses.', partial: 'Daļa pārbaužu neielādējās. Pārējais ir aktuāls.', stale: 'Pēdējā pārbaude ir 47 minūtes veca. Tā parādīta kā neaktuāla.', error: 'Pārbaudes neizdevās ielādēt. Nekas nav mainīts.', offline: 'Nav savienojuma. Redzams tas, kas ielādēts 14:10 EET.' },
    incident: '2026. gada 29. decembra incidents', open: [['Kopš', '12:40 EET'], ['Nākamais jaunums līdz', '14:35 EET'], ['Skartais', '1 operācija: iznākums nav zināms, bloķēta. E-pasta paziņojumi: kavējas kopš 13:58 EET'], ['Ko darīt', 'Nesūtiet operāciju vēlreiz: katra saglabā savu rezultātu']] as [string, string][], latest: 'Jaunumi', moved: { time: '14:10 EET', who: 'Dežurējošais inženieris', what: 'Tie paši fakti. Nākamais jaunums līdz 14:40.' }, updates: [{ time: '14:05 EET', who: 'Dežurējošais inženieris', what: 'Datubāzes atteice ir ierobežota. 1 operācijas iznākums joprojām nav zināms, tā ir bloķēta. E-pasts kavējas.' }, { time: '13:35 EET', who: 'Dežurējošais inženieris', what: 'Šīs operācijas ir bloķētas, līdz katra ir salīdzināta.' }, { time: '13:05 EET', who: 'Dežurējošais inženieris', what: 'Kopš 12:43 apkalpo rezerve. Starplaika operācijas tiek salīdzinātas ar avotiem.' }],
    will: { title: 'Ko šī lapa rādīs', rows: [['Pārbaudes', 'Tiek veiktas no ārpuses'], ['Incidenti', 'Datēti jaunumi tekstā'], ['Jūsu instalācija', 'Tai ir sava veselības lapa']] } as Listed,
    busy: 'Pārbaudes tiek ielādētas.', partialNote: 'Piegādes pārbaudes neielādējās.', staleNote: 'Vecāks par 5 minūšu robežu.', errorNote: 'Trases ID', offlineNote: 'Nekas netiek pieprasīts, kamēr savienojums neatgriežas.',
  },
};
export const status: Draw = (state, locale) => {
  const t = STATUS[locale];
  // incident-updated: the page after the public update of 14:10.
  const incident = state === 'incident' || state === 'incident-updated';
  const s = (incident ? 'incident' : state) as keyof typeof t.leads;
  const again: Link = { text: state === 'stale' ? t.refresh : t.retry, href: to(locale, 'D02-STATUS/operational'), kind: 'quiet' };
  const self = go(locale, 'selfhost', t.self, state === 'empty' ? 'quiet' : 'plain');
  const head = { title: t.title, lead: t.leads[s] };
  if (state === 'empty') return { ...head, acts: [self], object: { kind: 'rings', seal: 'brand', rings: ['asked', 'asked', 'asked', 'asked'], said: t.will.title, rows: t.will.rows }, sections: [] };
  const sim: Block = { kind: 'text', text: t.sim, sim: true };
  if (state === 'error') return { ...head, acts: [again, self], more: [sim, { kind: 'facts', rows: [[t.errorNote, { text: trace('D02-STATUS/error'), code: true }]] }], sections: [] };
  if (state === 'loading') return { ...head, acts: [self], more: [sim], sections: [{ id: 'checks', title: t.checks, blocks: [{ kind: 'busy', text: t.busy, rows: 6, shape: [['figure', 4]] }] }] };
  const failing = state === 'degraded' || incident;
  const result = (n: number): Exclude<Cell, string> => (n === 1 && incident ? { text: t.partly, tone: 'alert' } : n === 3 && failing ? { text: t.fail, tone: 'alert' } : n === 3 && state === 'partial' ? { text: t.unknown, tone: 'open' } : state === 'stale' || state === 'offline' ? { text: t.old, tone: 'over' } : { text: t.pass, tone: 'held' });
  // One ring for each check: solid while it passes, lit where someone has to act, open where the result is not known or not current.
  const ring = (n: number): Ring => ({ held: 'held', alert: 'on' } as Record<string, Ring>)[result(n).tone ?? ''] ?? 'asked';
  const object: Figure = { kind: 'rings', seal: 'brand', rings: t.names.map((_, n) => ring(n)), said: t.rim, rows: t.names.map((name, n) => [name, result(n)]) };
  const note = { partial: t.partialNote, stale: t.staleNote, offline: t.offlineNote }[state as string];
  const more: Block[] = note ? [sim, { kind: 'notice', alert: state !== 'offline', text: note }] : [sim];
  const later = state === 'incident-updated';
  const open = later ? t.open.map(([name, value]): [string, string] => [name, value === '14:35 EET' ? '14:40 EET' : value]) : t.open;
  const sections: Section[] = incident ? [facts('incident', { title: t.incident, rows: open }), { id: 'updates', title: t.latest, blocks: [{ kind: 'history', items: later ? [t.moved, ...t.updates] : t.updates }] }] : [];
  return { ...head, acts: note ? [again, self] : [self], object, more, sections };
};

const SIMPLE = {
  en: { offline: { title: 'You are offline', lead: 'Pages you opened before still work. So does checking a receipt.', retry: 'Try again', verify: 'Verify a receipt', works: { title: 'What still works', rows: [['Receipt check', 'On this device, as always'], ['Docs you opened', 'From the cache'], ['Everything else', 'Waits for the connection']] } as Listed }, missing: { title: 'Page not found', lead: 'The address may be old or mistyped. Search, or start from one of these.', home: 'Home', docs: 'Docs', search: 'Search' }, down: { title: 'Something failed on our side', lead: 'This page could not be shown.', retry: 'Try again', status: 'Status', sent: { title: 'If you had just sent something', rows: [['A form or an approval', 'Open its page again to see whether it arrived'], ['An operation', 'Is never repeated by a reload: it keeps one result']] } as Listed, trace: 'Trace ID', quote: 'Quote it to support' } },
  ru: { offline: { title: 'Нет сети', lead: 'Открытые ранее страницы работают. Проверка квитанции тоже.', retry: 'Повторить', verify: 'Проверить квитанцию', works: { title: 'Что продолжает работать', rows: [['Проверка квитанции', 'На этом устройстве, как всегда'], ['Открытая документация', 'Из кеша'], ['Всё остальное', 'Ждёт соединения']] } as Listed }, missing: { title: 'Страница не найдена', lead: 'Адрес мог устареть или содержать опечатку. Воспользуйтесь поиском или начните отсюда.', home: 'Главная', docs: 'Документация', search: 'Поиск' }, down: { title: 'Сбой на нашей стороне', lead: 'Эту страницу не удалось показать.', retry: 'Повторить', status: 'Состояние', sent: { title: 'Если вы только что что-то отправили', rows: [['Форма или одобрение', 'Откройте их страницу снова и проверьте, дошли ли они'], ['Операция', 'Перезагрузка её не повторяет: у неё один результат']] } as Listed, trace: 'Идентификатор трассы', quote: 'Сообщите его поддержке' } },
  lv: { offline: { title: 'Nav savienojuma', lead: 'Iepriekš atvērtās lapas darbojas. Kvīts pārbaude arī.', retry: 'Mēģināt vēlreiz', verify: 'Pārbaudīt kvīti', works: { title: 'Kas joprojām darbojas', rows: [['Kvīts pārbaude', 'Šajā ierīcē, kā vienmēr'], ['Atvērtā dokumentācija', 'No kešatmiņas'], ['Viss pārējais', 'Gaida savienojumu']] } as Listed }, missing: { title: 'Lapa nav atrasta', lead: 'Adrese var būt novecojusi vai kļūdaini ierakstīta. Meklējiet vai sāciet no šīm lapām.', home: 'Sākums', docs: 'Dokumentācija', search: 'Meklēt' }, down: { title: 'Kļūme mūsu pusē', lead: 'Šo lapu neizdevās parādīt.', retry: 'Mēģināt vēlreiz', status: 'Statuss', sent: { title: 'Ja tikko kaut ko nosūtījāt', rows: [['Veidlapa vai apstiprinājums', 'Atveriet tās lapu vēlreiz un pārbaudiet, vai tā ir saņemta'], ['Operācija', 'Pārlādēšana to neatkārto: tai ir viens rezultāts']] } as Listed, trace: 'Trases ID', quote: 'Nosauciet to atbalstam' } },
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
  return { title: t.title, lead: t.lead, acts: [go(locale, 'home', t.retry, 'quiet'), go(locale, 'status', t.status)], sections: [facts('sent', { ...t.sent, rows: [...t.sent.rows, [t.trace, { text: trace('D02-5XX/default'), code: true, note: t.quote }]] })] };
};
