// D05, the organization's own rules: members, roles, a policy with its draft, simulation and publication, the transfer of configuration, production and the audit log.
// Every name, address, identifier, date and number is fictional. A number stands for a measure in a demonstration and is never a result of PactLatch.
import type { Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell, type Field, type Link, type Row } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { TRACE, when } from './common';
import { IDS, OPS_IDS, ORG, POLICY, REPLAY, REVOCATION, SERVICES, STAFF, UNIT, ops } from './ops';

// The limit of one operation in every version of the policy.
const LIMIT = '250.00 EUR';
// The audit entries the detail pages are about, and the pseudonyms the log stores in place of names.
const AUDIT = { entry: 'aud_8k3n5p', view: 'aud_8k3n61', actor: 'act_4q7m2d', subject: 'sub_9t1v6x', right: 'audit.read_sensitive' };
// One event, one time (29 Dec 2026, EET). Every page of this file takes the moment of an event from here.
const AT = { refusedDev: '11:02', revokedIssue: '11:40', draft: '12:52', simulated: '13:08', deactivated: '13:23', asked: '13:31', refusedBuy: '13:39', refusedKey: '13:47', viewed: '14:02' };
const FILE = 'fernhill-config-2026-12-29.zip';
const mail = (name: string) => `${name.split(' ')[0].toLowerCase()}@${ORG.domain}`;

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    roles: {
      owner: x('Owner', 'Владелец', 'Īpašnieks'),
      admin: x('Administrator', 'Администратор', 'Administrators'),
      developer: x('Developer', 'Разработчик', 'Izstrādātājs'),
      approver: x('Approver', 'Согласующий', 'Saskaņotājs'),
      operator: x('Operator', 'Оператор', 'Operators'),
      auditor: x('Auditor', 'Аудитор', 'Auditors'),
      service: x('Service principal', 'Служебная учётная запись', 'Pakalpojuma konts'),
    },
    role: x('Role', 'Роль', 'Loma'),
    env: x('Environment', 'Среда', 'Vide'),
    test: x('Test', 'Тест', 'Tests'),
    live: x('Live', 'Рабочая среда', 'Darba vide'),
    both: x('Test, Live', 'Тест, рабочая среда', 'Tests, darba vide'),
    nothing: x('Nothing', 'Ничего', 'Nekas'),
    changed: x('Changed', 'Изменено', 'Mainīts'),
    reason: x('Reason', 'Причина', 'Iemesls'),
    trace: x('Trace ID', 'Идентификатор запроса', 'Pieprasījuma ID'),
    author: x('Author', 'Автор', 'Autors'),
    second: x('Second person', 'Второй человек', 'Otrs cilvēks'),
    cancel: x('Cancel', 'Отменить', 'Atcelt'),
    inForce: x('In force', 'Действует', 'Spēkā'),
    replaced: x('Replaced', 'Заменена', 'Aizstāta'),
    draft: x('Draft', 'Черновик', 'Melnraksts'),
    file: x('File', 'Файл', 'Fails'),
    known: x('How it is known', 'Откуда известно', 'Kā zināms'),
    requests: x('Requests', 'Обращения', 'Pieprasījumi'),
    version: (n: number) => x(`Version ${n}`, `Версия ${n}`, `${n}. versija`),
    policy: x(`“${POLICY.name}”`, `«${POLICY.name}»`, `„${POLICY.name}”`),
    day: (hm: string) => x(`29 Dec 2026, ${hm} EET`, `29 декабря 2026, ${hm} EET`, `2026. gada 29. decembrī, ${hm} EET`),
    allowed: x('Allowed under a grant', 'Разрешено по поручению', 'Atļauts ar pilnvarojumu'),
    consent: x('Extra consent', 'Дополнительное согласие', 'Papildu piekrišana'),
    review: x('Manual review', 'Ручная проверка', 'Manuāla pārbaude'),
    each: x('A person approves each one', 'Каждый раз согласует человек', 'Katru reizi saskaņo cilvēks'),
    sensitive: x('Deletion, payment details, wider rights', 'Удаление, платёжные реквизиты, расширение прав', 'Dzēšana, maksājumu rekvizīti, plašākas tiesības'),
  };
};

// The three steps of one change of a policy. A page of the path starts with them.
const path = (locale: Locale, n: number): Block => {
  const x = say3(locale);
  return { kind: 'steps', label: x('Steps of a policy change', 'Шаги изменения политики', 'Politikas izmaiņas soļi'), items: [x('Draft', 'Черновик', 'Melnraksts'), x('Simulation', 'Симуляция', 'Simulācija'), x('Publication', 'Публикация', 'Publicēšana')], at: n };
};

// What version 7 changes against version 6, one rule to a row.
const diff = (locale: Locale): Block => {
  const x = say3(locale);
  const t = words(locale);
  return {
    kind: 'compare',
    caption: x(`Version ${POLICY.published} against version ${POLICY.draft}`, `Версия ${POLICY.published} и версия ${POLICY.draft}`, `${POLICY.published}. versija pret ${POLICY.draft}. versiju`),
    cols: [x(`Version ${POLICY.published}, in force`, `Версия ${POLICY.published}, действует`, `${POLICY.published}. versija, spēkā`), x(`Version ${POLICY.draft}, draft`, `Версия ${POLICY.draft}, черновик`, `${POLICY.draft}. versija, melnraksts`)],
    same: x('Unchanged', 'Без изменений', 'Nemainās'),
    rows: [
      {
        term: x(`Bookings above ${POLICY.threshold}`, `Бронирования свыше ${POLICY.threshold}`, `Rezervācijas virs ${POLICY.threshold}`),
        a: t.allowed,
        b: x('Extra consent of the person', 'Дополнительное согласие человека', 'Cilvēka papildu piekrišana'),
        changed: true,
        why: x(`For agents that book flights at ${SERVICES.air.name} under a grant`, `Для агентов, которые бронируют рейсы ${SERVICES.air.name} по поручению`, `Aģentiem, kas ar pilnvarojumu rezervē ${SERVICES.air.name} lidojumus`),
      },
      { term: x(`Bookings up to ${POLICY.threshold}`, `Бронирования до ${POLICY.threshold}`, `Rezervācijas līdz ${POLICY.threshold}`), both: t.allowed },
      { term: x('Issue of equipment', 'Выдача оборудования', 'Aprīkojuma izsniegšana'), both: t.each },
      { term: x('Limit per operation', 'Предел на одну операцию', 'Robeža vienai operācijai'), both: LIMIT },
      { term: x('Two different people decide', 'Решают два разных человека', 'Lemj divi dažādi cilvēki'), both: t.sensitive },
      { term: x('Explicit denials', 'Явные запреты', 'Tiešie aizliegumi'), both: x('2, the same', '2, те же', '2, tie paši') },
    ],
  };
};

const members: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  const title = x('Members', 'Участники', 'Dalībnieki');
  const toMembers = { text: x('Back to members', 'К списку участников', 'Atpakaļ pie dalībniekiem'), kind: 'quiet' as const };
  const invitedBy = (who: string): Cell => ({ text: who, note: x('invitation', 'приглашение', 'uzaicinājums') });
  const local: Cell = { text: x('Local account', 'Локальная запись', 'Vietējais konts'), note: x('created the organization', 'создатель организации', 'izveidoja organizāciju') };
  const directory = x('Company directory', 'Корпоративный каталог', 'Uzņēmuma direktorijs');
  const fromGroup = (group: string): Cell => ({ text: directory, note: x(`group ${group}`, `группа ${group}`, `grupa ${group}`) });
  const active: Cell = { text: x('Active', 'Активен', 'Aktīvs'), tone: 'held' };
  const gone: Cell = { text: x('Deactivated', 'Деактивирован', 'Deaktivizēts'), tone: 'alert' };
  const people: [name: string, role: string, envs: string, last: string, source: Cell, group: string][] = [
    [STAFF.owner, t.roles.owner, t.both, '08:55', local, ''],
    [STAFF.admin, t.roles.admin, t.both, '09:20', invitedBy(STAFF.owner), 'pactlatch-admins'],
    [STAFF.developer, t.roles.developer, t.test, '09:48', invitedBy(STAFF.admin), 'pactlatch-developers'],
    [STAFF.operator, t.roles.operator, t.both, '12:38', invitedBy(STAFF.admin), 'pactlatch-operators'],
    [STAFF.auditor, t.roles.auditor, t.both, '13:55', invitedBy(STAFF.owner), 'pactlatch-auditors'],
  ];
  // synced: the members as the directory gave them at 13:23 EET, each with its state where the list has the last sign-in.
  const table = (synced = false): Block => ({
    kind: 'table',
    caption: synced
      ? x(`5 members after the synchronization of ${AT.deactivated} EET: 4 active, 1 deactivated`, `5 участников после синхронизации в ${AT.deactivated} EET: 4 активны, 1 деактивирован`, `5 dalībnieki pēc sinhronizācijas ${AT.deactivated} EET: 4 aktīvi, 1 deaktivizēts`)
      : x('5 members. Last sign-in: 29 Dec 2026, EET', '5 участников. Последний вход: 29 декабря 2026, EET', '5 dalībnieki. Pēdējā pierakstīšanās: 2026. gada 29. decembrī, EET'),
    head: [x('Member', 'Участник', 'Dalībnieks'), t.role, x('Environments', 'Среды', 'Vides'), synced ? x('State', 'Состояние', 'Stāvoklis') : x('Last sign-in', 'Последний вход', 'Pierakstījās'), x('Authority from', 'Полномочия от', 'Pilnvaras no')],
    rows: people.map(([name, role, envs, last, source, group]): Row => ({ cells: [{ text: name, note: mail(name) }, role, envs, !synced ? last : name === STAFF.developer ? gone : active, synced && group ? fromGroup(group) : source] })),
  });
  const lead = x(
    `5 people can sign in to ${ORG.name}. Each row names where that person's authority comes from.`,
    `В ${ORG.name} могут войти 5 человек. В каждой строке указано, откуда у человека полномочия.`,
    `Organizācijā ${ORG.name} var pierakstīties 5 cilvēki. Katrā rindā ir norādīts, no kurienes ir cilvēka pilnvaras.`,
  );
  const invitation = (last: [string, Cell | Cell[]]): Block => ({
    kind: 'facts',
    rows: [[x('To', 'Кому', 'Kam'), mail(STAFF.employee)], [t.role, t.roles.approver], [t.env, t.test], last, [x('Sent by', 'Кто отправил', 'Kas nosūtīja'), STAFF.admin]],
  });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead,
      actsAt: 'head',
      acts: { invite: x('Invite a member', 'Пригласить участника', 'Uzaicināt dalībnieku'), roles: { text: x('Roles and rights', 'Роли и права', 'Lomas un tiesības'), kind: 'quiet' } },
      blocks: [
        table(),
        { kind: 'text', text: x(`${STAFF.developer}, developer in Test:`, `${STAFF.developer}, разработчик в тестовой среде:`, `${STAFF.developer}, izstrādātājs testa vidē:`) },
        { kind: 'acts', links: [w.link('change-role', x('Change role', 'Изменить роль', 'Mainīt lomu'), 'quiet'), w.link('remove', x('Remove member', 'Удалить участника', 'Noņemt dalībnieku'), 'quiet')] },
      ],
    }),
    invite: () => ({
      title: x('Invite a member', 'Приглашение участника', 'Dalībnieka uzaicināšana'),
      frame,
      lead: x('The person gets the role only after they accept the invitation and sign in.', 'Человек получит роль только после того, как примет приглашение и войдёт.', 'Cilvēks saņem lomu tikai tad, kad pieņem uzaicinājumu un pierakstās.'),
      blocks: [
        {
          kind: 'form',
          action: w.to('send'),
          submit: x('Send the invitation', 'Отправить приглашение', 'Nosūtīt uzaicinājumu'),
          cancel: { text: t.cancel, href: w.state('list'), kind: 'quiet' },
          fields: [
            { name: 'email', label: x('Email', 'Электронная почта', 'E-pasts'), type: 'email', value: mail(STAFF.employee), required: true, hint: x('The invitation works once, for this address only, for 7 days.', 'Приглашение действует один раз, только для этого адреса, 7 дней.', 'Uzaicinājums der vienreiz, tikai šai adresei, 7 dienas.') },
            {
              name: 'role',
              label: t.role,
              value: 'approver',
              options: [['admin', t.roles.admin], ['developer', t.roles.developer], ['approver', t.roles.approver], ['operator', t.roles.operator], ['auditor', t.roles.auditor]],
              hint: x('An approver decides the requests that need a person and changes no settings.', 'Согласующий решает по запросам, которым нужен человек, и не меняет настройки.', 'Saskaņotājs lemj par pieprasījumiem, kam vajadzīgs cilvēks, un nemaina iestatījumus.'),
            },
            { name: 'env', label: t.env, value: 'test', options: [['test', t.test], ['live', t.live]], hint: x('The role holds in this environment only.', 'Роль действует только в этой среде.', 'Loma ir spēkā tikai šajā vidē.') },
          ],
        },
      ],
    }),
    invited: () => ({
      title: x('Invitation sent', 'Приглашение отправлено', 'Uzaicinājums nosūtīts'),
      frame,
      lead: x('Nobody was added yet. The invited person has no access until they accept.', 'Пока никто не добавлен. До принятия приглашения доступа у человека нет.', 'Vēl neviens nav pievienots. Līdz uzaicinājuma pieņemšanai cilvēkam piekļuves nav.'),
      blocks: [invitation([x('Expires', 'Истекает', 'Beidzas'), [d.until, x('in 7 days', 'через 7 дней', 'pēc 7 dienām')]])],
      acts: { back: toMembers },
    }),
    'invite-expired': () => ({
      title: x('The invitation expired', 'Срок приглашения истёк', 'Uzaicinājuma termiņš beidzās'),
      frame,
      lead: x('Nobody joined and no access was given. The link in the message no longer works.', 'Никто не присоединился, доступ не выдан. Ссылка из письма больше не действует.', 'Neviens nepievienojās, un piekļuve nav piešķirta. Saite no vēstules vairs nedarbojas.'),
      blocks: [invitation([x('Expired', 'Истекло', 'Beidzās'), d.yesterday])],
      acts: { resend: x('Invite again', 'Пригласить заново', 'Uzaicināt vēlreiz') },
    }),
    'role-confirm': () => {
      const gained = x('Gained', 'Появится', 'Iegūst');
      const lost = x('Lost', 'Пропадёт', 'Zaudē');
      return {
        title: x('Change a role', 'Изменение роли', 'Lomas maiņa'),
        frame,
        lead: x(
          `${STAFF.developer} moves from developer to operator in Test. The change takes effect at once.`,
          `${STAFF.developer} в тестовой среде становится оператором вместо разработчика. Изменение действует сразу.`,
          `${STAFF.developer} testa vidē no izstrādātāja kļūst par operatoru. Izmaiņa stājas spēkā uzreiz.`,
        ),
        blocks: [
          {
            kind: 'rights',
            label: x('Rights gained', 'Новые права', 'Iegūtās tiesības'),
            items: [
              { name: x('Re-read the source of an operation', 'Перечитать источник операции', 'Nolasīt operācijas avotu vēlreiz'), said: gained },
              { name: x('Resend a receipt', 'Отправить квитанцию повторно', 'Sūtīt kvīti atkārtoti'), said: gained },
              { name: x('Pause writes', 'Приостановить запись', 'Apturēt rakstīšanu'), said: gained },
            ],
          },
          {
            kind: 'rights',
            label: x('Rights lost', 'Утраченные права', 'Zaudētās tiesības'),
            items: [
              { name: x('Connect services and map their fields', 'Подключать сервисы и сопоставлять поля', 'Pievienot pakalpojumus un kartēt laukus'), said: lost, refused: true },
              { name: x('Publish a manifest', 'Публиковать манифест', 'Publicēt manifestu'), said: lost, refused: true },
              { name: x('Create and replace credentials', 'Создавать и заменять учётные данные', 'Izveidot un nomainīt akreditācijas datus'), said: lost, refused: true },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Stays as it is', 'Остаётся как есть', 'Paliek kā ir'), x('What he connected and published keeps working and stays in history under his name.', 'Всё, что он подключил и опубликовал, работает дальше и остаётся в истории под его именем.', 'Viss, ko viņš pievienoja un publicēja, turpina darboties un paliek vēsturē ar viņa vārdu.')],
              [x('Sessions', 'Сеансы', 'Sesijas'), x('Stay open. The next request already uses the new role.', 'Остаются открытыми. Следующий запрос уже идёт с новой ролью.', 'Paliek atvērtas. Nākamais pieprasījums jau izmanto jauno lomu.')],
            ],
          },
        ],
        acts: {
          confirm: {
            text: x('Change the role', 'Изменить роль', 'Mainīt lomu'),
            says: x('The developer rights end and the operator rights begin. The change is written to the audit log.', 'Права разработчика прекращаются, права оператора начинают действовать. Изменение записывается в журнал аудита.', 'Izstrādātāja tiesības beidzas, operatora tiesības sāk darboties. Izmaiņa tiek ierakstīta audita žurnālā.'),
          },
        },
        extra: [{ text: x('Keep the role', 'Оставить роль', 'Paturēt lomu'), href: w.state('list'), kind: 'quiet' }],
      };
    },
    'remove-confirm': () => ({
      title,
      frame,
      lead,
      blocks: [table()],
      dialog: {
        title: x(`Remove ${STAFF.developer}?`, `Удалить участника ${STAFF.developer}?`, `Noņemt dalībnieku ${STAFF.developer}?`),
        text: x('This needs the right members.manage. The person can be invited again later.', 'Для этого нужно право members.manage. Позже человека можно пригласить снова.', 'Tam vajadzīgas tiesības members.manage. Vēlāk cilvēku var uzaicināt atkal.'),
        ends: [
          [x('Sessions', 'Сеансы', 'Sesijas'), x('End at once', 'Завершаются сразу', 'Beidzas uzreiz')],
          [x('Role and access', 'Роль и доступ', 'Loma un piekļuve'), x('Removed in Test', 'Снимаются в тестовой среде', 'Tiek noņemtas testa vidē')],
          [x('His decisions and changes', 'Его решения и изменения', 'Viņa lēmumi un izmaiņas'), x('Stay in history under his name', 'Остаются в истории под его именем', 'Paliek vēsturē ar viņa vārdu')],
          [x('Services he connected', 'Подключённые им сервисы', 'Viņa pievienotie pakalpojumi'), x('Keep working', 'Работают дальше', 'Turpina darboties')],
        ],
      },
      acts: { confirm: { text: x('Remove the member', 'Удалить участника', 'Noņemt dalībnieku'), kind: 'ink' } },
      extra: [{ text: x('Keep the member', 'Оставить участника', 'Paturēt dalībnieku'), href: w.state('list'), kind: 'quiet', focus: true }],
    }),
    'last-owner': () => ({
      title: x('The last owner stays', 'Последний владелец остаётся', 'Pēdējais īpašnieks paliek'),
      frame,
      lead: x(
        `${STAFF.owner} is the only owner of ${ORG.name}, so this account cannot be removed or given a lower role. Nothing was changed.`,
        `${STAFF.owner} — единственный владелец ${ORG.name}, поэтому эту учётную запись нельзя удалить или понизить в роли. Ничего не изменено.`,
        `${STAFF.owner} ir vienīgais ${ORG.name} īpašnieks, tāpēc šo kontu nevar noņemt vai pazemināt lomā. Nekas nav mainīts.`,
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Owners now', 'Владельцев сейчас', 'Īpašnieku pašlaik'), '1'],
            [x('To change this', 'Чтобы это изменить', 'Lai to mainītu'), x('Give the owner role to another member first. After that this account can be changed.', 'Сначала дайте роль владельца другому участнику. После этого эту учётную запись можно будет изменить.', 'Vispirms piešķiriet īpašnieka lomu citam dalībniekam. Pēc tam šo kontu varēs mainīt.')],
          ],
        },
      ],
      acts: { back: toMembers },
    }),
    'directory-managed': () => ({
      title: x('Members from the directory', 'Участники из каталога', 'Dalībnieki no direktorija'),
      frame,
      lead: x(
        'Members and their roles come from the company directory through SCIM. What the directory controls cannot be changed here.',
        'Участники и их роли приходят из корпоративного каталога по SCIM. То, чем управляет каталог, здесь изменить нельзя.',
        'Dalībnieki un viņu lomas nāk no uzņēmuma direktorija ar SCIM. To, ko pārvalda direktorijs, šeit mainīt nevar.',
      ),
      actsAt: 'head',
      acts: { directory: x('Open directory settings', 'Настройки каталога', 'Direktorija iestatījumi') },
      top: [
        {
          kind: 'notice',
          text: x('To add a person, change a role or deactivate an account, change the group in the directory.', 'Чтобы добавить человека, изменить роль или деактивировать учётную запись, измените группу в каталоге.', 'Lai pievienotu cilvēku, mainītu lomu vai deaktivizētu kontu, mainiet grupu direktorijā.'),
        },
      ],
      blocks: [
        table(true),
        {
          kind: 'facts',
          rows: [
            [x('Set in the directory', 'Задаётся в каталоге', 'Nosaka direktorijs'), x('Who is a member, the role of each (by group), deactivation', 'Кто участник, роль каждого (по группе), деактивация', 'Kas ir dalībnieks, katra loma (pēc grupas), deaktivizēšana')],
            [x('Set here', 'Задаётся здесь', 'Nosaka šeit'), x('The local account of the owner, which works when the directory does not answer', 'Локальная учётная запись владельца: она работает, когда каталог не отвечает', 'Īpašnieka vietējais konts, kas darbojas, kad direktorijs neatbild')],
            [x('Last synchronization', 'Последняя синхронизация', 'Pēdējā sinhronizācija'), [t.day(AT.deactivated), x('47 min ago', '47 мин назад', 'pirms 47 min')]],
            [x('What it changed', 'Что она изменила', 'Ko tā mainīja'), x(`Deactivated ${STAFF.developer}. His sessions ended and his role is not in force.`, `Деактивирован ${STAFF.developer}. Его сеансы завершены, роль не действует.`, `Deaktivizēts ${STAFF.developer}. Viņa sesijas ir beigtas, un loma nav spēkā.`)],
          ],
        },
      ],
    }),
    deactivated: () => ({
      title: x(`${STAFF.developer} is deactivated`, `${STAFF.developer} деактивирован`, `${STAFF.developer} ir deaktivizēts`),
      frame,
      lead: x(
        `The company directory deactivated this account on ${t.day(AT.deactivated)}. Nothing was deleted.`,
        `Корпоративный каталог деактивировал эту учётную запись ${t.day(AT.deactivated)}. Ничего не удалено.`,
        `Uzņēmuma direktorijs šo kontu deaktivizēja ${t.day(AT.deactivated)}. Nekas nav dzēsts.`,
      ),
      actsAt: 'head',
      marks: [
        [x('Source of authority', 'Источник полномочий', 'Pilnvaru avots'), `${directory}, SCIM`],
        [x('Sessions', 'Сеансы', 'Sesijas'), { text: x('Ended', 'Завершены', 'Beigtas'), tone: 'over' }],
        [x('Decisions', 'Решения', 'Lēmumi'), { text: x('Kept in history', 'Остаются в истории', 'Paliek vēsturē'), tone: 'held' }],
      ],
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('The agent Courier has no curator', 'У агента Courier нет куратора', 'Aģentam Courier nav kuratora'),
          text: x(
            `${STAFF.developer} answered for it. Its sensitive rights are suspended until another person accepts it.`,
            `За него отвечал ${STAFF.developer}. Его чувствительные права приостановлены, пока агента не примет другой человек.`,
            `Par to atbildēja ${STAFF.developer}. Tā sensitīvās tiesības ir apturētas, līdz aģentu pieņem cits cilvēks.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'parts',
          items: [
            {
              title: x('Suspended', 'Приостановлено', 'Apturēts'),
              status: { text: x(`Since ${AT.deactivated} EET`, `С ${AT.deactivated} EET`, `Kopš ${AT.deactivated} EET`), tone: 'alert' },
              rows: [
                [x('Sign-in', 'Вход', 'Pierakstīšanās'), x('Refused', 'Отклоняется', 'Tiek noraidīta')],
                [x('Open sessions', 'Открытые сеансы', 'Atvērtās sesijas'), x('All ended', 'Все завершены', 'Visas beigtas')],
                [t.role, x('Developer in Test: not in force', 'Разработчик в тестовой среде: не действует', 'Izstrādātājs testa vidē: nav spēkā')],
                [x('Sensitive rights of Courier', 'Чувствительные права Courier', 'Courier sensitīvās tiesības'), x('Wait for a new curator', 'Ждут нового куратора', 'Gaida jaunu kuratoru')],
              ],
            },
            {
              title: x('Keeps working', 'Продолжает работать', 'Turpina darboties'),
              status: { text: x('Unchanged', 'Без изменений', 'Bez izmaiņām'), tone: 'held' },
              rows: [
                [x('Services he connected', 'Подключённые им сервисы', 'Viņa pievienotie pakalpojumi'), `${SERVICES.stores.name}, ${SERVICES.air.name}`],
                [x('Manifests he published', 'Опубликованные им манифесты', 'Viņa publicētie manifesti'), x('In force', 'Действуют', 'Spēkā')],
                [x('His decisions and changes', 'Его решения и изменения', 'Viņa lēmumi un izmaiņas'), x('In history under his name', 'В истории под его именем', 'Vēsturē ar viņa vārdu')],
                [x('Other rights of Courier', 'Остальные права Courier', 'Pārējās Courier tiesības'), x('As before', 'Как раньше', 'Kā iepriekš')],
              ],
            },
          ],
        },
        {
          kind: 'history',
          items: [
            { time: `${AT.deactivated} EET`, who: directory, what: x('Deactivated the account through SCIM.', 'Деактивировал учётную запись по SCIM.', 'Deaktivizēja kontu ar SCIM.') },
            {
              time: '13:24 EET',
              who: 'PactLatch',
              what: x(
                'Ended every session of the account, suspended its role and put Courier in the queue of agents without a curator.',
                'Завершил все сеансы учётной записи, приостановил её роль и поставил Courier в очередь агентов без куратора.',
                'Beidza visas konta sesijas, apturēja tā lomu un ielika Courier rindā pie aģentiem bez kuratora.',
              ),
            },
          ],
        },
      ],
      acts: { agents: x('Agents without a curator', 'Агенты без куратора', 'Aģenti bez kuratora'), back: toMembers },
    }),
  };
  return states[state]?.();
};

const roles: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const no = x('No', 'Нет', 'Nē');
  const read = x('Read', 'Чтение', 'Lasīšana');
  const none = x('None', 'Нет', 'Nav');
  const toRoles = { text: x('Back to roles', 'К списку ролей', 'Atpakaļ pie lomām'), kind: 'quiet' as const };
  const states: Record<string, () => AppSpec> = {
    matrix: () => {
      const open = w.to('open');
      const row = (name: string, ...cells: string[]): Row => ({ cells: [{ text: name, href: open }, ...cells] });
      const all = x('Everything', 'Всё', 'Viss');
      const manage = x('Manage', 'Управление', 'Pārvaldība');
      const recovery = x('Recovery', 'Восстановление', 'Atkopšana');
      const readExport = x('Read, export', 'Чтение, выгрузка', 'Lasīšana, eksports');
      const held = (action: string, name: string, who: string, note?: string): Row => ({ cells: [action, { text: name, code: true }, note ? { text: who, note } : who] });
      return {
        title: x('Roles', 'Роли', 'Lomas'),
        frame,
        lead: x(`7 roles and what each may do in ${ORG.name}. A person can hold more than one.`, `7 ролей и то, что каждая позволяет в ${ORG.name}. У человека может быть несколько ролей.`, `7 lomas un tas, ko katra atļauj organizācijā ${ORG.name}. Cilvēkam var būt vairākas lomas.`),
        top: [
          {
            kind: 'notice',
            title: x('Managing a connection is not a right to buy', 'Управление подключением не даёт права покупать', 'Savienojuma pārvaldība nedod tiesības pirkt'),
            text: x(
              'An administrator of a connection does not inherit the right to approve a purchase. That right comes from the approver role alone, and the owner gives it separately.',
              'Администратор подключения не наследует право согласовывать покупку. Это право даёт только роль согласующего, и владелец назначает её отдельно.',
              'Savienojuma administrators nemanto tiesības saskaņot pirkumu. Šīs tiesības dod tikai saskaņotāja loma, un īpašnieks to piešķir atsevišķi.',
            ),
          },
        ],
        blocks: [
          {
            kind: 'table',
            caption: x('What each role may do, by area', 'Что позволяет каждая роль, по областям', 'Ko atļauj katra loma, pa jomām'),
            head: [t.role, x('Settings', 'Настройки', 'Iestatījumi'), x('Operations', 'Операции', 'Operācijas'), x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Purchases', 'Покупки', 'Pirkumi')],
            rows: [
              row(t.roles.owner, all, all, readExport, no),
              row(t.roles.admin, manage, x('Read, pause', 'Чтение, пауза', 'Lasīšana, pauze'), read, no),
              row(t.roles.developer, x('Services', 'Сервисы', 'Pakalpojumi'), none, none, no),
              row(t.roles.approver, none, none, none, x('Decides', 'Решает', 'Lemj')),
              row(t.roles.operator, read, recovery, none, no),
              row(t.roles.auditor, read, read, readExport, no),
              row(t.roles.service, none, x('Own calls', 'Свои вызовы', 'Savi izsaukumi'), none, no),
            ],
          },
          {
            kind: 'facts',
            rows: [
              [manage, x('Services, policies and members. Write and production stay with the owner.', 'Сервисы, политики и участники. Запись и рабочая среда остаются за владельцем.', 'Pakalpojumi, politikas un dalībnieki. Rakstīšana un darba vide paliek īpašniekam.')],
              [recovery, x('Re-read the source, resend the receipt, pause writes.', 'Перечитать источник, отправить квитанцию повторно, приостановить запись.', 'Nolasīt avotu vēlreiz, sūtīt kvīti atkārtoti, apturēt rakstīšanu.')],
            ],
          },
          {
            kind: 'table',
            caption: x('Sensitive actions: the right each needs and the roles that hold it', 'Чувствительные действия: нужное право и роли, у которых оно есть', 'Sensitīvās darbības: vajadzīgās tiesības un lomas, kam tās ir'),
            head: [x('Action', 'Действие', 'Darbība'), x('Right', 'Право', 'Tiesības'), x('Held by', 'У кого есть', 'Kam ir')],
            rows: [
              held(x('Enable production', 'Включить рабочую среду', 'Ieslēgt darba vidi'), 'production.enable', t.roles.owner),
              held(x('Enable write for a service', 'Включить запись для сервиса', 'Ieslēgt rakstīšanu pakalpojumam'), 'services.enable_write', t.roles.owner),
              held(x('Approve a purchase', 'Согласовать покупку', 'Saskaņot pirkumu'), 'approvals.decide', t.roles.approver),
              held(x('Publish a policy', 'Опубликовать политику', 'Publicēt politiku'), 'policies.publish', x('Owner, administrator', 'Владелец, администратор', 'Īpašnieks, administrators'), x('as the second person, never the author; a rollback takes one person', 'вторым человеком, но не автор; откат делает один человек', 'kā otrs cilvēks, nekad autors; atritināšanu veic viens cilvēks')),
              held(x('See masked fields', 'Видеть скрытые поля', 'Redzēt maskētos laukus'), AUDIT.right, t.roles.auditor, x('with a reason, and the view is recorded', 'с причиной, просмотр записывается', 'ar iemeslu, un skatījums tiek ierakstīts')),
              held(x('Read the audit log', 'Читать журнал аудита', 'Lasīt audita žurnālu'), 'audit.read', x('Owner, administrator, auditor', 'Владелец, администратор, аудитор', 'Īpašnieks, administrators, auditors')),
              held(x('Export the audit log', 'Выгрузить журнал аудита', 'Eksportēt audita žurnālu'), 'exports.create', x('Owner, auditor', 'Владелец, аудитор', 'Īpašnieks, auditors')),
            ],
          },
        ],
      };
    },
    role: () => {
      const allowed = x('Allowed', 'Разрешено', 'Atļauts');
      const ownerOnly = x('Owner only', 'Только владелец', 'Tikai īpašnieks');
      return {
        title: t.roles.admin,
        frame,
        lead: x(
          'Runs the connections, the rules and the members of the organization. It does not buy, and it does not switch on write or production.',
          'Ведёт подключения, правила и участников организации. Не покупает и не включает ни запись, ни рабочую среду.',
          'Pārvalda organizācijas savienojumus, noteikumus un dalībniekus. Nepērk un neieslēdz ne rakstīšanu, ne darba vidi.',
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [x('Held by', 'У кого эта роль', 'Kam ir šī loma'), STAFF.admin],
              [x('Scope', 'Область', 'Tvērums'), x(`${ORG.name}: Test and Live`, `${ORG.name}: тест и рабочая среда`, `${ORG.name}: tests un darba vide`)],
              [x('Given by', 'Кто назначил', 'Kas piešķīra'), STAFF.owner],
            ],
          },
          {
            kind: 'rights',
            label: x('What an administrator may do', 'Что может администратор', 'Ko drīkst administrators'),
            items: [
              { name: x('Connect services and change their mapping', 'Подключать сервисы и менять сопоставление', 'Pievienot pakalpojumus un mainīt kartējumu'), said: allowed },
              { name: x('Edit a policy and ask for its publication', 'Править политику и запрашивать публикацию', 'Labot politiku un lūgt to publicēt'), said: allowed },
              { name: x('Approve a sensitive change made by another person', 'Согласовать чувствительное изменение другого человека', 'Saskaņot cita cilvēka sensitīvu izmaiņu'), said: allowed },
              { name: x('Invite members and change roles', 'Приглашать участников и менять роли', 'Uzaicināt dalībniekus un mainīt lomas'), said: allowed },
              { name: x('Pause writes', 'Приостановить запись', 'Apturēt rakstīšanu'), said: allowed },
              { name: x('Read the audit log', 'Читать журнал аудита', 'Lasīt audita žurnālu'), said: allowed },
              { name: x('Enable write for a service', 'Включить запись для сервиса', 'Ieslēgt rakstīšanu pakalpojumam'), said: ownerOnly, refused: true },
              { name: x('Enable production', 'Включить рабочую среду', 'Ieslēgt darba vidi'), said: ownerOnly, refused: true },
              { name: x('Approve a purchase', 'Согласовать покупку', 'Saskaņot pirkumu'), said: x('Not inherited: the approver role', 'Не наследуется: роль согласующего', 'Netiek mantots: saskaņotāja loma'), refused: true },
              { name: x('See masked fields', 'Видеть скрытые поля', 'Redzēt maskētos laukus'), said: x('A separate right, with a reason', 'Отдельное право, с указанием причины', 'Atsevišķas tiesības, ar iemeslu'), refused: true },
            ],
          },
        ],
        acts: { back: toRoles },
      };
    },
    'same-decision': () => {
      const denied: Cell = { text: x('Denied', 'Отказано', 'Atteikts'), tone: 'over' };
      const why: Cell = { text: 'permission_missing', code: true, note: x('the role has no right approvals.decide', 'у роли нет права approvals.decide', 'lomai nav tiesību approvals.decide') };
      const place = (name: string, how: string): Row => ({ cells: [{ text: name, note: how }, denied, why] });
      return {
        title: x('One right, checked in three places', 'Одно право, три места проверки', 'Vienas tiesības, trīs pārbaudes vietas'),
        frame,
        lead: x(
          'The interface, the API and the audit log read the same right for one role, object, action and scope. So they give one decision with one reason.',
          'Интерфейс, API и журнал аудита читают одно и то же право для одной роли, объекта, действия и области. Поэтому решение и причина у них одни.',
          'Saskarne, API un audita žurnāls vienai lomai, objektam, darbībai un tvērumam nolasa vienas un tās pašas tiesības. Tāpēc lēmums un iemesls tiem ir vieni.',
        ),
        blocks: [
          {
            kind: 'facts',
            rows: [
              [t.role, [t.roles.admin, STAFF.admin]],
              [x('Object', 'Объект', 'Objekts'), [x(`Offer of ${SERVICES.air.name}`, `Предложение ${SERVICES.air.name}`, `${SERVICES.air.name} piedāvājums`), { text: IDS.offer, code: true }]],
              [x('Action', 'Действие', 'Darbība'), x('Approve the purchase', 'Согласовать покупку', 'Saskaņot pirkumu')],
              [x('Scope', 'Область', 'Tvērums'), x(`${ORG.name}, Test, ${SERVICES.air.name}`, `${ORG.name}, тест, ${SERVICES.air.name}`, `${ORG.name}, tests, ${SERVICES.air.name}`)],
              [x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'), { text: 'approvals.decide', code: true }],
            ],
          },
          {
            kind: 'table',
            caption: x('What each place answers for this role', 'Что отвечает каждое место для этой роли', 'Ko katra vieta atbild šai lomai'),
            head: [x('Where', 'Где', 'Kur'), x('Decision', 'Решение', 'Lēmums'), t.reason],
            rows: [
              place(x('Interface', 'Интерфейс', 'Saskarne'), x('the button is off with the reason beside it, and it sends no request', 'кнопка отключена, причина написана рядом, запрос не отправляется', 'poga ir izslēgta, iemesls rakstīts blakus, un pieprasījums netiek sūtīts')),
              place('API', x(`the request of ${AT.refusedBuy} EET got status 403 with the reason in the body`, `запрос в ${AT.refusedBuy} EET получил статус 403 с причиной в теле ответа`, `pieprasījums ${AT.refusedBuy} EET saņēma statusu 403 ar iemeslu atbildes pamattekstā`)),
              place(x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x(`one entry, of the API request of ${AT.refusedBuy} EET`, `одна запись: о запросе к API в ${AT.refusedBuy} EET`, `viens ieraksts: par API pieprasījumu ${AT.refusedBuy} EET`)),
            ],
          },
        ],
        extra: [{ ...toRoles, href: w.state('matrix') }],
      };
    },
  };
  return states[state]?.();
};

const policies: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const title = x('Policies', 'Политики', 'Politikas');
  const days = {
    v6: x('15 Dec 2026', '15 декабря 2026', '2026. gada 15. decembrī'),
    v5: x('3 Dec 2026', '3 декабря 2026', '2026. gada 3. decembrī'),
    v4: x('2 Dec 2026', '2 декабря 2026', '2026. gada 2. decembrī'),
    v3: x('20 Nov 2026', '20 ноября 2026', '2026. gada 20. novembrī'),
    v2: x('12 Nov 2026', '12 ноября 2026', '2026. gada 12. novembrī'),
    v1: x('4 Nov 2026', '4 ноября 2026', '2026. gada 4. novembrī'),
  };
  const rollback = x('Rollback: the content of version 3 again', 'Откат: снова содержание версии 3', 'Atritināšana: atkal 3. versijas saturs');
  const over: Cell = { text: t.replaced, tone: 'over' };
  const by = (author: string, second: string): Cell => ({ text: author, note: second });
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: x(
        `Version ${POLICY.published} of ${t.policy} decides in Test now. Version ${POLICY.draft} is a draft and decides nothing.`,
        `Сейчас в тестовой среде решения принимает версия ${POLICY.published} политики ${t.policy}. Версия ${POLICY.draft} — черновик и ничего не решает.`,
        `Testa vidē pašlaik lemj politikas ${t.policy} ${POLICY.published}. versija. ${POLICY.draft}. versija ir melnraksts un neko nelemj.`,
      ),
      actsAt: 'head',
      acts: { open: x('Open the draft', 'Открыть черновик', 'Atvērt melnrakstu'), history: { text: x('Publication history', 'История публикаций', 'Publicēšanas vēsture'), kind: 'quiet' } },
      blocks: [
        {
          kind: 'table',
          caption: x(`Versions of ${t.policy}, newest first`, `Версии политики ${t.policy}, сначала новые`, `Politikas ${t.policy} versijas, jaunākās vispirms`),
          head: [x('Version', 'Версия', 'Versija'), x('State', 'Состояние', 'Stāvoklis'), t.author, x('Time', 'Время', 'Laiks')],
          rows: [
            { cells: [t.version(7), { text: t.draft, tone: 'open' }, STAFF.admin, t.day(AT.draft)] },
            { cells: [t.version(6), { text: t.inForce, tone: 'lit' }, STAFF.owner, days.v6] },
            { cells: [{ text: t.version(5), note: rollback }, over, STAFF.owner, days.v5] },
            { cells: [t.version(4), over, STAFF.admin, days.v4] },
          ],
        },
      ],
    }),
    history: () => ({
      title: x('Publication history', 'История публикаций', 'Publicēšanas vēsture'),
      crumb: POLICY.name,
      frame,
      lead: x(
        'Each publication is a new version, and a rollback is one too. Version 5 published the content of version 3 again, and version 4 stays in this list.',
        'Каждая публикация — новая версия, и откат тоже. Версия 5 снова опубликовала содержание версии 3, а версия 4 осталась в этом списке.',
        'Katra publicēšana ir jauna versija, un atritināšana arī. 5. versija vēlreiz publicēja 3. versijas saturu, un 4. versija paliek šajā sarakstā.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('6 publications in Test, newest first', '6 публикаций в тестовой среде, сначала новые', '6 publicēšanas testa vidē, jaunākās vispirms'),
          head: [x('Version', 'Версия', 'Versija'), x('Published', 'Опубликована', 'Publicēta'), x('Author, second', 'Автор, второй', 'Autors, otrs'), x('What it did', 'Что она сделала', 'Ko tā izdarīja')],
          rows: [
            { cells: [t.version(6), days.v6, by(STAFF.owner, STAFF.admin), x(`Limit per operation: ${LIMIT}`, `Предел на одну операцию: ${LIMIT}`, `Robeža vienai operācijai: ${LIMIT}`)] },
            { cells: [t.version(5), days.v5, { text: STAFF.owner, note: x('rollback: no second person', 'откат: без второго человека', 'atritināšana: bez otra cilvēka') }, rollback] },
            { cells: [t.version(4), days.v4, by(STAFF.admin, STAFF.owner), x('Equipment issued without a person', 'Выдача оборудования без человека', 'Aprīkojuma izsniegšana bez cilvēka')] },
            { cells: [t.version(3), days.v3, by(STAFF.admin, STAFF.owner), x('Two people decide wider rights', 'Расширение прав решают двое', 'Plašākas tiesības lemj divi')] },
            { cells: [t.version(2), days.v2, by(STAFF.owner, STAFF.admin), x('Denial of passing a grant on', 'Запрет передавать поручение дальше', 'Aizliegums nodot pilnvarojumu tālāk')] },
            { cells: [t.version(1), days.v1, { text: STAFF.owner, note: x('first version: no second person', 'первая версия: без второго человека', 'pirmā versija: bez otra cilvēka') }, x('A person approves every write', 'Каждую запись согласует человек', 'Katru rakstīšanu saskaņo cilvēks')] },
          ],
        },
      ],
      acts: { open: x('Compare with the draft', 'Сравнить с черновиком', 'Salīdzināt ar melnrakstu') },
      extra: [{ text: x('Back to versions', 'К списку версий', 'Atpakaļ pie versijām'), href: w.state('list'), kind: 'quiet' }],
    }),
    empty: () => ({
      title,
      frame,
      blocks: [
        {
          kind: 'empty',
          title: x('Only the default policy exists', 'Есть только политика по умолчанию', 'Ir tikai noklusējuma politika'),
          text: x(
            'It allows reading and asks a person to approve every write. A policy of your own starts as a draft and decides nothing until it is published.',
            'Она разрешает чтение и требует, чтобы каждую запись согласовал человек. Ваша политика начинается с черновика и ничего не решает, пока не опубликована.',
            'Tā atļauj lasīšanu un prasa, lai katru rakstīšanu saskaņo cilvēks. Jūsu politika sākas kā melnraksts un neko nelemj, līdz tiek publicēta.',
          ),
        },
      ],
      acts: { create: x('Create a policy', 'Создать политику', 'Izveidot politiku') },
    }),
  };
  return states[state]?.();
};

const policyEdit: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const crumb = POLICY.name;
  const title = x('Policy draft', 'Черновик политики', 'Politikas melnraksts');
  const how: [string, string][] = [['each', t.each], ['grant', x('Allowed under a grant, within its limits', 'Разрешено по поручению в его пределах', 'Atļauts ar pilnvarojumu tā robežās')]];
  // bad: the two values the check refused, each with the sentence that says what to do.
  const amount = (money: string) => money.split(' ')[0];
  // One class of sensitive change to a field: who decides it is a choice of two.
  const decides: [string, string][] = [['two', x('Two different people', 'Два разных человека', 'Divi dažādi cilvēki')], ['one', x('One person', 'Один человек', 'Viens cilvēks')]];
  const fields = (bad = false): Field[] => [
    { name: 'bookings', label: x('Bookings and purchases', 'Бронирования и покупки', 'Rezervācijas un pirkumi'), value: 'grant', options: how },
    {
      name: 'threshold',
      label: x('Extra consent above, EUR', 'Дополнительное согласие свыше, EUR', 'Papildu piekrišana virs, EUR'),
      value: bad ? '150,00' : amount(POLICY.threshold),
      hint: x('New in version 7. Above this amount the person is asked again, even under a grant.', 'Новое в версии 7. Свыше этой суммы человека спрашивают снова, даже при поручении.', 'Jauns 7. versijā. Virs šīs summas cilvēkam jautā vēlreiz, arī ar pilnvarojumu.'),
      ...(bad ? { error: x('Write the amount with a point, as in 150.00.', 'Запишите сумму с точкой, например 150.00.', 'Rakstiet summu ar punktu, piemēram, 150.00.') } : {}),
    },
    {
      name: 'limit',
      label: x('Limit per operation, EUR', 'Предел на одну операцию, EUR', 'Robeža vienai operācijai, EUR'),
      value: bad ? '100.00' : amount(LIMIT),
      ...(bad ? { error: x('The limit is below the threshold of extra consent. Raise the limit or lower the threshold.', 'Предел ниже порога дополнительного согласия. Поднимите предел или снизьте порог.', 'Robeža ir zemāka par papildu piekrišanas slieksni. Paaugstiniet robežu vai pazeminiet slieksni.') } : {}),
    },
    { name: 'issue', label: x('Issue of equipment', 'Выдача оборудования', 'Aprīkojuma izsniegšana'), value: 'each', options: how },
    { name: 'deletion', label: x('Deletion: who decides', 'Удаление: кто решает', 'Dzēšana: kas lemj'), value: 'two', choices: decides },
    { name: 'payment', label: x('Payment details: who decides', 'Платёжные реквизиты: кто решает', 'Maksājumu rekvizīti: kas lemj'), value: 'two', choices: decides },
    { name: 'rights', label: x('Wider rights: who decides', 'Расширение прав: кто решает', 'Plašākas tiesības: kas lemj'), value: 'two', choices: decides },
    {
      name: 'deny',
      label: x('Explicit denials', 'Явные запреты', 'Tiešie aizliegumi'),
      area: true,
      value: x('An agent passes its grant on to another agent\nAn agent changes payment details', 'Агент передаёт своё поручение другому агенту\nАгент меняет платёжные реквизиты', 'Aģents nodod savu pilnvarojumu citam aģentam\nAģents maina maksājumu rekvizītus'),
      hint: x('One to a line. A denial wins over every permission.', 'По одному в строке. Запрет сильнее любого разрешения.', 'Pa vienam rindā. Aizliegums ir stiprāks par jebkuru atļauju.'),
    },
  ];
  const marks: [string, Cell][] = [
    [t.draft, { text: t.version(POLICY.draft), tone: 'open' }],
    [t.inForce, { text: t.version(POLICY.published), tone: 'lit' }],
  ];
  const states: Record<string, () => AppSpec> = {
    editing: () => ({
      title,
      crumb,
      frame,
      lead: x('The rules of version 7. Nothing here decides anything until the version is published.', 'Правила версии 7. Ничто здесь ничего не решает, пока версия не опубликована.', '7. versijas noteikumi. Nekas šeit neko nelemj, līdz versija ir publicēta.'),
      marks,
      top: [path(locale, 0)],
      blocks: [
        {
          kind: 'form',
          action: w.to('simulate'),
          submit: x('Save and simulate', 'Сохранить и симулировать', 'Saglabāt un simulēt'),
          cancel: w.link('compare', x('Compare with version 6', 'Сравнить с версией 6', 'Salīdzināt ar 6. versiju'), 'quiet'),
          note: x('Saving publishes nothing. Version 6 stays in force.', 'Сохранение ничего не публикует. Версия 6 продолжает действовать.', 'Saglabāšana neko nepublicē. 6. versija paliek spēkā.'),
          fields: fields(),
        },
      ],
    }),
    compare: () => ({
      title: x('Draft against published', 'Черновик и опубликованная версия', 'Melnraksts pret publicēto'),
      crumb,
      frame,
      lead: x('One rule changes. The other five are the same in both versions.', 'Меняется одно правило. Остальные пять одинаковы в обеих версиях.', 'Mainās viens noteikums. Pārējie pieci abās versijās ir vienādi.'),
      top: [path(locale, 0)],
      blocks: [
        diff(locale),
        {
          kind: 'facts',
          rows: [
            [x('For agents', 'Для агентов', 'Aģentiem'), x(`A booking above ${POLICY.threshold} waits for the person, even under a grant.`, `Бронирование свыше ${POLICY.threshold} ждёт человека даже при поручении.`, `Rezervācija virs ${POLICY.threshold} gaida cilvēku arī ar pilnvarojumu.`)],
            [x('For people', 'Для людей', 'Cilvēkiem'), x('One more question above the threshold. Nothing changes below it.', 'Ещё один вопрос выше порога. Ниже порога ничего не меняется.', 'Vēl viens jautājums virs sliekšņa. Zem tā nekas nemainās.')],
            [x('For services', 'Для сервисов', 'Pakalpojumiem'), x('Nothing changes in the contract or the manifest.', 'В контракте и манифесте ничего не меняется.', 'Līgumā un manifestā nekas nemainās.')],
            [x('Decisions already made', 'Уже принятые решения', 'Jau pieņemtie lēmumi'), x('Stay as they are. Each new check uses the version in force at that moment.', 'Остаются как есть. Каждая новая проверка идёт по версии, действующей в этот момент.', 'Paliek kā ir. Katra jauna pārbaude izmanto tajā brīdī spēkā esošo versiju.')],
          ],
        },
      ],
      acts: { simulate: x('Simulate version 7', 'Симулировать версию 7', 'Simulēt 7. versiju') },
      extra: [{ text: x('Back to the draft', 'Назад к черновику', 'Atpakaļ pie melnraksta'), href: w.state('editing'), kind: 'quiet' }],
    }),
    invalid: () => ({
      title,
      crumb,
      frame,
      top: [
        path(locale, 0),
        {
          kind: 'notice',
          alert: true,
          title: x('Two fields need a correction', 'Два поля нужно исправить', 'Divi lauki jāizlabo'),
          text: x('The draft is kept with your values, and nothing was published. Each field below says what to change.', 'Черновик сохранён с вашими значениями, ничего не опубликовано. У каждого поля ниже написано, что изменить.', 'Melnraksts ir saglabāts ar jūsu vērtībām, un nekas nav publicēts. Pie katra lauka zemāk ir rakstīts, kas jāmaina.'),
        },
      ],
      blocks: [{ kind: 'form', action: w.to('fix'), submit: x('Save the corrections', 'Сохранить исправления', 'Saglabāt labojumus'), fields: fields(true) }],
    }),
    stale: () => ({
      title,
      crumb,
      frame,
      actsAt: 'head',
      top: [
        path(locale, 0),
        {
          kind: 'notice',
          alert: true,
          title: x('A newer version was published while you edited', 'Пока вы правили, опубликована более новая версия', 'Kamēr labojāt, tika publicēta jaunāka versija'),
          text: x(
            'Your draft is kept as it is and was not published. Compare it with the version in force before you go on.',
            'Ваш черновик сохранён без изменений и не опубликован. Прежде чем продолжать, сравните его с действующей версией.',
            'Jūsu melnraksts ir saglabāts bez izmaiņām un nav publicēts. Pirms turpināt, salīdziniet to ar spēkā esošo versiju.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Your draft', 'Ваш черновик', 'Jūsu melnraksts'), [t.version(POLICY.draft), x(`saved ${t.day(AT.draft)}`, `сохранён ${t.day(AT.draft)}`, `saglabāts ${t.day(AT.draft)}`)]],
            [x('It started from', 'Он начат с', 'Tas sākts no'), t.version(5)],
            [x('In force now', 'Сейчас действует', 'Pašlaik spēkā'), { text: t.version(POLICY.published), tone: 'lit' }],
            [t.changed, t.nothing],
          ],
        },
      ],
      acts: { compare: x('Compare with version 6', 'Сравнить с версией 6', 'Salīdzināt ar 6. versiju') },
    }),
  };
  return states[state]?.();
};

const policySim: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame();
  const crumb = POLICY.name;
  const moved = REPLAY.toConsent + REPLAY.toReview;
  const title = x('Policy simulation', 'Симуляция политики', 'Politikas simulācija');
  // K02: this sentence is in view on every page of the simulation.
  const still: Block = {
    kind: 'notice',
    title: x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās'),
    text: x(`Version ${POLICY.published} keeps deciding until another version is published.`, `Решения по-прежнему принимает версия ${POLICY.published}, пока не опубликована другая.`, `Lemj joprojām ${POLICY.published}. versija, līdz tiek publicēta cita.`),
  };
  const top = [path(locale, 1), still];
  // The requests are made for this test. None was recorded from a person or an agent.
  const sample = x(`${REPLAY.total} synthetic requests`, `${REPLAY.total} синтетических обращений`, `${REPLAY.total} sintētiski pieprasījumi`);
  const made = x('made for this test, none comes from a person', 'созданы для этой проверки, ни одно не взято у людей', 'izveidoti šai pārbaudei, neviens nav ņemts no cilvēkiem');
  const counted = x('Counted in this run', 'Подсчитано в этом прогоне', 'Saskaitīts šajā izpildē');
  const above = x(`Bookings above ${POLICY.threshold}`, `Бронирования свыше ${POLICY.threshold}`, `Rezervācijas virs ${POLICY.threshold}`);
  const noApprover = x('no approver named', 'согласующий не назначен', 'saskaņotājs nav norādīts');
  const tooFew = x('Not decided: facts missing', 'Не решено: не хватает фактов', 'Nav izlemts: trūkst faktu');
  const undecided = x('Not decided', 'Не решено', 'Nav izlemts');
  const allowed = x('Allowed', 'Разрешено', 'Atļauts');
  const denied = x('Denied', 'Запрещено', 'Aizliegts');
  const toPublish = x('Go to publication', 'Перейти к публикации', 'Pāriet uz publicēšanu');
  const coverage = x(`${REPLAY.covered} of ${REPLAY.total} requests`, `${REPLAY.covered} из ${REPLAY.total} обращений`, `${REPLAY.covered} no ${REPLAY.total} pieprasījumiem`);
  const states: Record<string, () => AppSpec> = {
    ready: () => ({
      title,
      crumb,
      frame,
      lead: x(
        `Version 7 is run against ${sample} made for this test. Nothing is written and no command is sent.`,
        `Версия 7 проверяется на наборе, созданном для этой проверки: ${sample}. Ничего не записывается, команды не отправляются.`,
        `7. versija tiek izpildīta ar šai pārbaudei izveidotu kopu: ${sample}. Nekas netiek rakstīts, un komandas netiek sūtītas.`,
      ),
      top,
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Proposed', 'Предлагается', 'Piedāvātā'), [t.version(POLICY.draft), t.draft]],
            [x('Compared with', 'Сравнивается с', 'Salīdzina ar'), [t.version(POLICY.published), t.inForce]],
            [x('Sample', 'Выборка', 'Izlase'), [sample, made]],
            [x('Written', 'Записывается', 'Tiek rakstīts'), t.nothing],
          ],
        },
        o.demo,
      ],
      acts: { run: x('Run the simulation', 'Запустить симуляцию', 'Palaist simulāciju') },
    }),
    running: () => ({
      title: x('Simulating version 7', 'Идёт симуляция версии 7', 'Notiek 7. versijas simulācija'),
      crumb,
      frame,
      top,
      blocks: [{ kind: 'busy', text: x(`Replaying ${sample} against version 7.`, `Проверяем версию 7: ${sample}.`, `Izpilda 7. versiju: ${sample}.`), rows: 3 }, o.demo],
      events: {
        done: x(`Done: ${moved} decisions change`, `Готово: изменятся ${moved} решений`, `Pabeigts: mainītos ${moved} lēmumi`),
        none: x('Done: no decision changes', 'Готово: решения не изменятся', 'Pabeigts: lēmumi nemainītos'),
        failed: x('The simulation failed', 'Симуляция не выполнена', 'Simulācija neizdevās'),
      },
    }),
    result: () => ({
      title: x(`${moved} decisions would change`, `Изменятся ${moved} решений`, `Mainītos ${moved} lēmumi`),
      crumb,
      frame,
      lead: x(
        `Of ${sample}, ${moved} would get another decision under version 7. This is a forecast for this sample only.`,
        `Из набора (${sample}) другое решение по версии 7 получили бы ${moved}. Это прогноз только для этой выборки.`,
        `No kopas (${sample}) ar 7. versiju citu lēmumu saņemtu ${moved}. Tā ir prognoze tikai šai izlasei.`,
      ),
      top,
      blocks: [
        {
          kind: 'table',
          caption: x(`Decisions that would change, by class. Sample: ${sample}. ${counted}`, `Решения, которые изменятся, по классам. Выборка: ${sample}. ${counted}`, `Lēmumi, kas mainītos, pa klasēm. Izlase: ${sample}. ${counted}`),
          head: [x('Class', 'Класс', 'Klase'), t.version(POLICY.published), t.version(POLICY.draft), t.requests],
          num: [3],
          rows: [
            { cells: [above, allowed, t.consent, String(REPLAY.toConsent)] },
            { cells: [{ text: above, note: noApprover }, allowed, t.review, String(REPLAY.toReview)] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Unchanged', 'Без изменений', 'Nemainās'), x(`${REPLAY.stayAllowed} stay allowed, ${REPLAY.stayDenied} stay denied`, `${REPLAY.stayAllowed} остаются разрешёнными, ${REPLAY.stayDenied} остаются запрещёнными`, `${REPLAY.stayAllowed} paliek atļauti, ${REPLAY.stayDenied} paliek aizliegti`)],
            [tooFew, x(`${REPLAY.noFacts} requests have no amount or no grant`, `${REPLAY.noFacts} обращений: нет суммы или поручения`, `${REPLAY.noFacts} pieprasījumi: nav summas vai pilnvarojuma`)],
            [x('Coverage', 'Охват', 'Pārklājums'), coverage],
          ],
        },
        o.demo,
      ],
      acts: { publish: toPublish },
      extra: [{ text: x('Open the replay report', 'Открыть отчёт о прогоне', 'Atvērt izpildes pārskatu'), href: w.state('replay-report'), kind: 'quiet' }],
    }),
    'no-impact': () => ({
      title: x('No decision would change', 'Ни одно решение не изменится', 'Neviens lēmums nemainītos'),
      crumb,
      frame,
      lead: x(
        `Every request of the sample that could be decided gets the same decision under version 7. The sample covers ${coverage}, so it is not proof for every case.`,
        `Все обращения выборки, по которым удалось принять решение, получают то же решение по версии 7. Выборка охватывает ${coverage}, поэтому это не доказательство для всех случаев.`,
        `Visi izlases pieprasījumi, par kuriem varēja izlemt, ar 7. versiju saņem to pašu lēmumu. Izlase aptver ${coverage}, tāpēc tas nav pierādījums visiem gadījumiem.`,
      ),
      top,
      blocks: [
        {
          kind: 'table',
          caption: x(`Result of the simulation. Sample: ${sample}. ${counted}`, `Результат симуляции. Выборка: ${sample}. ${counted}`, `Simulācijas rezultāts. Izlase: ${sample}. ${counted}`),
          head: [x('Result', 'Результат', 'Rezultāts'), t.requests],
          num: [1],
          rows: [
            { cells: [x('Another decision', 'Другое решение', 'Cits lēmums'), '0'] },
            { cells: [x('The same decision', 'То же решение', 'Tas pats lēmums'), String(REPLAY.covered)] },
            { cells: [tooFew, String(REPLAY.noFacts)] },
          ],
        },
        o.demo,
      ],
      acts: { publish: toPublish },
    }),
    failed: () => ({
      title: x('The simulation failed', 'Симуляция не выполнена', 'Simulācija neizdevās'),
      crumb,
      frame,
      actsAt: 'head',
      top: [
        path(locale, 1),
        {
          kind: 'notice',
          alert: true,
          title: x('No access has changed', 'Доступы не изменились', 'Piekļuves nav mainījušās'),
          text: x(
            'The simulation stopped before it finished and its partial result was discarded. Business data was not touched and no command was sent.',
            'Симуляция остановилась, не дойдя до конца, и её частичный результат отброшен. Бизнес-данные не затронуты, команды не отправлялись.',
            'Simulācija apstājās pirms beigām, un tās daļējais rezultāts ir atmests. Biznesa dati nav skarti, un komandas nav sūtītas.',
          ),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.reason, x('The synthetic sample was not built in 10 seconds', 'Синтетическая выборка не создана за 10 секунд', 'Sintētiskā izlase netika izveidota 10 sekunžu laikā')],
            [t.trace, { text: TRACE, code: true }],
            [t.changed, t.nothing],
          ],
        },
      ],
      acts: { retry: x('Try again', 'Попробовать снова', 'Mēģināt vēlreiz') },
    }),
    'replay-report': () => {
      const line = (n: number, en: string, ru: string, lv: string): Cell => x(`${n} of ${REPLAY.total}. ${en}`, `${n} из ${REPLAY.total}. ${ru}`, `${n} no ${REPLAY.total}. ${lv}`);
      const sampleRow: Cell[] = [{ text: SERVICES.air.action, code: true }, '206.00 EUR', x('a synthetic request, with no person behind it', 'синтетическое обращение, за ним нет человека', 'sintētisks pieprasījums, aiz tā nav cilvēka')];
      return {
        title: x('Replay report', 'Отчёт о прогоне', 'Atkārtotās izpildes pārskats'),
        crumb,
        frame,
        lead: x(
          `Version 7 was replayed on ${sample}: ${made}. No real command was sent.`,
          `Версия 7 проверена на наборе (${sample}): ${made}. Ни одной настоящей команды не отправлено.`,
          `7. versija izpildīta ar kopu (${sample}): ${made}. Neviena īsta komanda nav nosūtīta.`,
        ),
        top,
        blocks: [
          {
            kind: 'table',
            caption: x(
              `Transitions of the decision, version ${POLICY.published} to version ${POLICY.draft}. ${counted}`,
              `Переходы решений от версии ${POLICY.published} к версии ${POLICY.draft}. ${counted}`,
              `Lēmumu pārejas no ${POLICY.published}. uz ${POLICY.draft}. versiju. ${counted}`,
            ),
            head: [x('Transition', 'Переход', 'Pāreja'), t.version(POLICY.published), t.version(POLICY.draft), t.requests],
            num: [3],
            rows: [
              { cells: [x('Stays allowed', 'Остаётся разрешённым', 'Paliek atļauts'), allowed, allowed, String(REPLAY.stayAllowed)] },
              { cells: [x('Stays denied', 'Остаётся запрещённым', 'Paliek aizliegts'), denied, denied, String(REPLAY.stayDenied)] },
              { cells: [x('To extra consent', 'К дополнительному согласию', 'Uz papildu piekrišanu'), allowed, t.consent, String(REPLAY.toConsent)] },
              { cells: [x('To manual review', 'К ручной проверке', 'Uz manuālu pārbaudi'), allowed, t.review, String(REPLAY.toReview)] },
              { cells: [tooFew, undecided, undecided, String(REPLAY.noFacts)] },
            ],
          },
          { kind: 'head', text: x('The same as a list, with the reason', 'То же списком, с причиной', 'Tas pats sarakstā, ar iemeslu') },
          {
            kind: 'facts',
            rows: [
              [x('Stays allowed', 'Остаётся разрешённым', 'Paliek atļauts'), line(REPLAY.stayAllowed, `The amount is at most ${POLICY.threshold} and the grant covers it.`, `Сумма не больше ${POLICY.threshold}, и поручение её покрывает.`, `Summa nepārsniedz ${POLICY.threshold}, un pilnvarojums to sedz.`)],
              [x('Stays denied', 'Остаётся запрещённым', 'Paliek aizliegts'), line(REPLAY.stayDenied, 'An explicit denial or the limit per operation applies in both versions.', 'В обеих версиях действует явный запрет или предел на одну операцию.', 'Abās versijās darbojas tiešs aizliegums vai robeža vienai operācijai.')],
              [x('To extra consent', 'К дополнительному согласию', 'Uz papildu piekrišanu'), [line(REPLAY.toConsent, `The amount is above ${POLICY.threshold}. Example:`, `Сумма больше ${POLICY.threshold}. Пример:`, `Summa pārsniedz ${POLICY.threshold}. Piemērs:`), ...sampleRow]],
              [x('To manual review', 'К ручной проверке', 'Uz manuālu pārbaudi'), line(REPLAY.toReview, `The amount is above ${POLICY.threshold} and the grant names no approver.`, `Сумма больше ${POLICY.threshold}, а в поручении не назван согласующий.`, `Summa pārsniedz ${POLICY.threshold}, un pilnvarojumā nav norādīts saskaņotājs.`)],
              [tooFew, line(REPLAY.noFacts, 'The request has no amount or no grant, so neither version can decide.', 'В обращении нет суммы или поручения, поэтому ни одна версия не может решить.', 'Pieprasījumā nav summas vai pilnvarojuma, tāpēc neviena versija nevar izlemt.')],
              [x('Coverage', 'Охват', 'Pārklājums'), coverage],
              [x('Coming into force', 'Вступление в силу', 'Stāšanās spēkā'), x('Only through publication, which a second person approves', 'Только через публикацию, которую согласует второй человек', 'Tikai ar publicēšanu, ko saskaņo otrs cilvēks')],
            ],
          },
          o.demo,
        ],
        acts: { open: { text: x('Open the full report', 'Открыть полный отчёт', 'Atvērt pilno pārskatu'), kind: 'quiet' } },
      };
    },
  };
  return states[state]?.();
};

const policyPublish: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  const crumb = POLICY.name;
  const moved = REPLAY.toConsent + REPLAY.toReview;
  const history = x('Publication history', 'История публикаций', 'Publicēšanas vēsture');
  const next = POLICY.draft + 1;
  const affected = x(
    `${moved} of ${REPLAY.total} synthetic requests of the simulation would get another decision`,
    `${moved} из ${REPLAY.total} синтетических обращений симуляции получили бы другое решение`,
    `${moved} no ${REPLAY.total} simulācijas sintētiskajiem pieprasījumiem saņemtu citu lēmumu`,
  );
  const fresh: [string, string] = [x('Freshness limit', 'Предел давности', 'Svaiguma robeža'), x('15 minutes. After that a service that still holds version 6 is refused until it reads version 7.', '15 минут. После этого сервис, у которого осталась версия 6, получает отказ, пока не прочитает версию 7.', '15 minūtes. Pēc tam pakalpojums, kam vēl ir 6. versija, saņem atteikumu, līdz nolasa 7. versiju.')];
  const affects: [string, string] = [x('Operations affected', 'Затронутые операции', 'Skartās operācijas'), affected];
  const undo: [string, string] = [t.version(POLICY.published), x(`Stays in history. A rollback would be a new version ${POLICY.draft + 1}.`, `Остаётся в истории. Откат станет новой версией ${POLICY.draft + 1}.`, `Paliek vēsturē. Atritināšana būtu jauna ${POLICY.draft + 1}. versija.`)];
  const asked: Cell = x(`${t.day(AT.asked)}, 39 min ago`, `${t.day(AT.asked)}, 39 мин назад`, `${t.day(AT.asked)}, pirms 39 min`);
  const whoDecides = x(`${STAFF.owner}, or another owner or administrator who is not the author`, `${STAFF.owner} либо другой владелец или администратор, не являющийся автором`, `${STAFF.owner} vai cits īpašnieks vai administrators, kas nav autors`);
  const publishedMarks: [string, Cell][] = [
    [t.version(POLICY.draft), { text: t.inForce, tone: 'lit' }],
    [t.version(POLICY.published), { text: t.replaced, tone: 'over' }],
  ];
  const publishedBody: Block[] = [
    {
      kind: 'facts',
      rows: [
        [t.author, STAFF.admin],
        [t.second, STAFF.owner],
        [x('Published', 'Опубликована', 'Publicēta'), d.now],
        [x('In force everywhere by', 'Действует везде не позже', 'Spēkā visur ne vēlāk kā'), [t.day('14:25'), x('in 15 min', 'через 15 мин', 'pēc 15 min')]],
        [t.version(POLICY.published), x('Kept in history with its author', 'Остаётся в истории со своим автором', 'Paliek vēsturē ar savu autoru')],
      ],
    },
  ];
  const publishedTitle = x('Version 7 is published', 'Версия 7 опубликована', '7. versija ir publicēta');
  const publishedLead = x(
    `Every new check in Test uses version ${POLICY.draft}. The author and the second person are recorded.`,
    `Каждая новая проверка в тестовой среде идёт по версии ${POLICY.draft}. Автор и второй человек записаны.`,
    `Katra jauna pārbaude testa vidē izmanto ${POLICY.draft}. versiju. Autors un otrs cilvēks ir ierakstīti.`,
  );
  const states: Record<string, () => AppSpec> = {
    confirm: () => ({
      title: x('Publish version 7', 'Публикация версии 7', '7. versijas publicēšana'),
      crumb,
      frame,
      lead: x(
        `Version ${POLICY.draft} replaces version ${POLICY.published} in Test for every new check. It is a sensitive change, so it comes into force only after a second person approves it.`,
        `Версия ${POLICY.draft} заменяет версию ${POLICY.published} в тестовой среде для каждой новой проверки. Это чувствительное изменение, поэтому оно вступает в силу только после согласования вторым человеком.`,
        `${POLICY.draft}. versija testa vidē aizstāj ${POLICY.published}. versiju katrai jaunai pārbaudei. Tā ir sensitīva izmaiņa, tāpēc tā stājas spēkā tikai pēc otra cilvēka saskaņojuma.`,
      ),
      top: [path(locale, 2)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Effective', 'Вступает в силу', 'Stājas spēkā'), x('At once, when the second person approves', 'Сразу, как только согласует второй человек', 'Uzreiz, kad saskaņo otrs cilvēks')],
            fresh,
            affects,
            [x('Operations already decided', 'Уже решённые операции', 'Jau izlemtās operācijas'), x('Keep their decision', 'Сохраняют своё решение', 'Patur savu lēmumu')],
            undo,
            [t.second, x(`Needed. You are the author and cannot approve it. Who can decide: ${whoDecides}.`, `Нужен. Вы автор и согласовать не можете. Решить может: ${whoDecides}.`, `Vajadzīgs. Jūs esat autors un saskaņot nevarat. Lemt var: ${whoDecides}.`)],
          ],
        },
        o.demo,
      ],
      acts: { publish: x('Ask to publish', 'Запросить публикацию', 'Lūgt publicēšanu') },
    }),
    published: () => ({
      title: publishedTitle,
      crumb,
      frame,
      lead: publishedLead,
      marks: publishedMarks,
      top: [path(locale, 3)],
      blocks: publishedBody,
      acts: { history: { text: history, kind: 'quiet' }, rollback: { text: x('Roll back to version 6', 'Откатить к версии 6', 'Atritināt uz 6. versiju'), kind: 'plain' } },
    }),
    'rollback-confirm': () => ({
      title: publishedTitle,
      crumb,
      frame,
      lead: publishedLead,
      marks: publishedMarks,
      blocks: publishedBody,
      dialog: {
        title: x('Roll back to the content of version 6?', 'Откатить к содержанию версии 6?', 'Atritināt uz 6. versijas saturu?'),
        text: x(
          `A rollback publishes the content of version ${POLICY.published} again as version ${next}. It needs the right policies.publish and no second person, because that content was in force before. Nothing is erased.`,
          `Откат заново публикует содержание версии ${POLICY.published} как версию ${next}. Для него нужно право policies.publish, а второй человек не нужен: это содержание уже действовало. Ничего не стирается.`,
          `Atritināšana vēlreiz publicē ${POLICY.published}. versijas saturu kā ${next}. versiju. Tai vajadzīgas tiesības policies.publish, bet otrs cilvēks nav vajadzīgs: šis saturs jau bija spēkā. Nekas netiek dzēsts.`,
        ),
        ends: [
          [t.version(next), x('In force, with you as its author', 'Действует, её автор — вы', 'Spēkā, tās autors esat jūs')],
          [t.version(POLICY.draft), x('Replaced, kept with its author', 'Заменена, остаётся со своим автором', 'Aizstāta, paliek ar savu autoru')],
          [x(`Bookings above ${POLICY.threshold}`, `Бронирования свыше ${POLICY.threshold}`, `Rezervācijas virs ${POLICY.threshold}`), x('Allowed under a grant again', 'Снова разрешены по поручению', 'Atkal atļautas ar pilnvarojumu')],
          [x('Decisions made under version 7', 'Решения, принятые по версии 7', 'Ar 7. versiju pieņemtie lēmumi'), x('Stay as they are', 'Остаются как есть', 'Paliek kā ir')],
        ],
      },
      acts: { confirm: { text: x('Roll back', 'Откатить', 'Atritināt'), kind: 'ink' } },
      extra: [{ text: x('Keep version 7', 'Оставить версию 7', 'Paturēt 7. versiju'), href: w.state('published'), kind: 'quiet', focus: true }],
    }),
    'rolled-back': () => ({
      title: x(`Rolled back as version ${next}`, `Откат выполнен: версия ${next}`, `Atritināts kā ${next}. versija`),
      crumb,
      frame,
      lead: x(
        `Version ${next} has the content of version ${POLICY.published}. Versions ${POLICY.published} and ${POLICY.draft} stay in history, each with its author.`,
        `В версии ${next} содержание версии ${POLICY.published}. Версии ${POLICY.published} и ${POLICY.draft} остаются в истории, каждая со своим автором.`,
        `${next}. versijā ir ${POLICY.published}. versijas saturs. ${POLICY.published}. un ${POLICY.draft}. versija paliek vēsturē, katra ar savu autoru.`,
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('The last three versions in Test', 'Последние три версии в тестовой среде', 'Pēdējās trīs versijas testa vidē'),
          head: [x('Version', 'Версия', 'Versija'), x('State', 'Состояние', 'Stāvoklis'), t.author, x('What it is', 'Что это', 'Kas tā ir')],
          rows: [
            { cells: [t.version(next), { text: t.inForce, tone: 'lit' }, STAFF.admin, x(`Rollback: the content of version ${POLICY.published}`, `Откат: содержание версии ${POLICY.published}`, `Atritināšana: ${POLICY.published}. versijas saturs`)] },
            { cells: [t.version(POLICY.draft), { text: t.replaced, tone: 'over' }, STAFF.admin, x(`Extra consent above ${POLICY.threshold}`, `Дополнительное согласие свыше ${POLICY.threshold}`, `Papildu piekrišana virs ${POLICY.threshold}`)] },
            { cells: [t.version(POLICY.published), { text: t.replaced, tone: 'over' }, STAFF.owner, x(`Limit per operation: ${LIMIT}`, `Предел на одну операцию: ${LIMIT}`, `Robeža vienai operācijai: ${LIMIT}`)] },
          ],
        },
        { kind: 'facts', rows: [[x('Rolled back', 'Откат выполнен', 'Atritināts'), d.now], [t.second, x('Not needed for a rollback', 'Для отката не нужен', 'Atritināšanai nav vajadzīgs')], [x('Erased', 'Стёрто', 'Dzēsts'), t.nothing]] },
      ],
      acts: { history: { text: history, kind: 'quiet' } },
    }),
    'awaiting-second': () => ({
      title: x('Waiting for a second person', 'Ждёт второго человека', 'Gaida otru cilvēku'),
      crumb,
      frame,
      lead: x(
        `You asked to publish version ${POLICY.draft}. It is a sensitive change and you are its author, so you cannot approve it.`,
        `Вы запросили публикацию версии ${POLICY.draft}. Это чувствительное изменение, и вы его автор, поэтому согласовать его не можете.`,
        `Jūs lūdzāt publicēt ${POLICY.draft}. versiju. Tā ir sensitīva izmaiņa, un jūs esat tās autors, tāpēc jūs to saskaņot nevarat.`,
      ),
      marks: [
        [t.version(POLICY.draft), { text: x('Waits for approval', 'Ждёт согласования', 'Gaida saskaņojumu'), tone: 'open' }],
        [t.version(POLICY.published), { text: t.inForce, tone: 'lit' }],
      ],
      top: [path(locale, 2)],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Asked by', 'Кто запросил', 'Kas lūdza'), [x(`${STAFF.admin} (you)`, `${STAFF.admin} (вы)`, `${STAFF.admin} (jūs)`), asked]],
            [x('Who can decide', 'Кто может решить', 'Kas var lemt'), whoDecides],
            [x('Told about it', 'Кому сообщено', 'Kam paziņots'), x(`${STAFF.owner}, in the console and by email`, `${STAFF.owner}: в консоли и по электронной почте`, `${STAFF.owner}: konsolē un e-pastā`)],
            [x('Your own approval', 'Ваше согласование', 'Jūsu saskaņojums'), { text: x('Not possible: you are the author', 'Невозможно: вы автор', 'Nav iespējams: jūs esat autors'), tone: 'over' }],
            [x('What changes', 'Что меняется', 'Kas mainās'), x(`Extra consent above ${POLICY.threshold}`, `Дополнительное согласие свыше ${POLICY.threshold}`, `Papildu piekrišana virs ${POLICY.threshold}`)],
            [x('Deadline', 'Срок', 'Termiņš'), x('None. Nothing is published by a timer.', 'Нет. По таймеру ничего не публикуется.', 'Nav. Pēc taimera nekas netiek publicēts.')],
          ],
        },
      ],
      acts: {
        history: { text: history, kind: 'quiet' },
        withdraw: { text: x('Withdraw the request', 'Отозвать запрос', 'Atsaukt lūgumu'), kind: 'quiet' },
      },
    }),
    'second-review': () => ({
      title: x('Review a policy change', 'Проверка изменения политики', 'Politikas izmaiņas izskatīšana'),
      crumb,
      frame: o.frame(STAFF.owner),
      lead: x(
        `${STAFF.admin} asks to publish version ${POLICY.draft} of ${t.policy} in Test. You did not write it, so you can decide.`,
        `${STAFF.admin} просит опубликовать версию ${POLICY.draft} политики ${t.policy} в тестовой среде. Вы её не писали, поэтому можете решить.`,
        `${STAFF.admin} lūdz testa vidē publicēt politikas ${t.policy} ${POLICY.draft}. versiju. Jūs to nerakstījāt, tāpēc varat lemt.`,
      ),
      top: [path(locale, 2)],
      blocks: [
        diff(locale),
        {
          kind: 'facts',
          rows: [
            [x('Asked by', 'Кто запросил', 'Kas lūdza'), [STAFF.admin, asked]],
            [x('For whom it changes', 'Для кого меняется', 'Kam tas mainās'), x(`Agents that book flights at ${SERVICES.air.name} under a grant, and the people they book for`, `Агенты, которые бронируют рейсы ${SERVICES.air.name} по поручению, и люди, для которых они бронируют`, `Aģenti, kas ar pilnvarojumu rezervē ${SERVICES.air.name} lidojumus, un cilvēki, kam tie rezervē`)],
            affects,
            [x('Not decided in the simulation', 'В симуляции не решено', 'Simulācijā nav izlemts'), x(`${REPLAY.noFacts} synthetic requests: no amount or no grant`, `${REPLAY.noFacts} синтетических обращений: нет суммы или поручения`, `${REPLAY.noFacts} sintētiski pieprasījumi: nav summas vai pilnvarojuma`)],
            [x('Effective', 'Вступает в силу', 'Stājas spēkā'), x('At once, when you approve', 'Сразу, как только вы согласуете', 'Uzreiz, kad saskaņojat')],
            fresh,
            undo,
            [x('Right needed to approve', 'Право для согласования', 'Saskaņošanai vajadzīgās tiesības'), [{ text: 'policies.publish', code: true }, x('you have it as owner', 'оно у вас есть как у владельца', 'jums tās ir kā īpašniekam')]],
          ],
        },
        o.demo,
      ],
      acts: {
        approve: {
          kind: 'ink',
          text: x('Approve and publish', 'Согласовать публикацию', 'Saskaņot un publicēt'),
          says: x(`Version ${POLICY.draft} comes into force in Test. Your name is recorded as the second person.`, `Версия ${POLICY.draft} вступает в силу в тестовой среде. Ваше имя записывается как второй человек.`, `${POLICY.draft}. versija stājas spēkā testa vidē. Jūsu vārds tiek ierakstīts kā otrs cilvēks.`),
        },
        decline: {
          text: x('Decline', 'Отклонить', 'Noraidīt'),
          says: x(`Version ${POLICY.published} stays in force. The draft returns to its author unchanged.`, `Версия ${POLICY.published} продолжает действовать. Черновик возвращается автору без изменений.`, `${POLICY.published}. versija paliek spēkā. Melnraksts bez izmaiņām atgriežas pie autora.`),
        },
      },
    }),
  };
  return states[state]?.();
};

const transfer: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame();
  const title = x('Configuration transfer', 'Перенос конфигурации', 'Konfigurācijas pārnešana');
  const never: Cell = { text: x('Never in the file', 'Никогда не попадает в файл', 'Failā nekad nav'), withheld: true };
  const file: Cell = { text: FILE, code: true };
  const notSet: Cell = { text: x('Not set', 'Не задан', 'Nav iestatīts'), tone: 'alert' };
  const secret = (name: string, used: string): Row => ({ cells: [{ text: name, code: true }, used, notSet] });
  const inFile = x('In the file', 'В файле', 'Failā');
  const hereNow = x('Here now', 'Здесь сейчас', 'Šeit pašlaik');
  const happens = x('What happens', 'Что произойдёт', 'Kas notiks');
  const states: Record<string, () => AppSpec> = {
    export: () => ({
      title,
      frame,
      lead: x(
        `This moves ${ORG.name} from the managed cloud to a self-hosted installation, or back. The file carries configuration and history and no secret.`,
        `Так ${ORG.name} переезжает из управляемого облака в свою установку или обратно. В файле конфигурация и история, секретов в нём нет.`,
        `Tā ${ORG.name} pārceļas no pārvaldīta mākoņa uz pašu instalāciju vai atpakaļ. Failā ir konfigurācija un vēsture, un nav neviena noslēpuma.`,
      ),
      blocks: [
        {
          kind: 'pairs',
          sides: [
            {
              title: x('In the file', 'В файле', 'Failā'),
              rows: [
                [x('Services', 'Сервисы', 'Pakalpojumi'), x('3, with mappings and every manifest version', '3, с сопоставлениями и всеми версиями манифестов', '3, ar kartējumiem un visām manifestu versijām')],
                [x('Policies', 'Политики', 'Politikas'), x('Every version with its author', 'Все версии с авторами', 'Visas versijas ar autoriem')],
                [x('Members and roles', 'Участники и роли', 'Dalībnieki un lomas'), x('5 members', '5 участников', '5 dalībnieki')],
                [x('History', 'История', 'Vēsture'), x('Audit log and receipts, with identifiers and signatures', 'Журнал аудита и квитанции с идентификаторами и подписями', 'Audita žurnāls un kvītis ar identifikatoriem un parakstiem')],
              ],
            },
            {
              title: x('Left out', 'Не выгружается', 'Netiek eksportēts'),
              rows: [
                [x('Secrets of credentials', 'Секреты учётных данных', 'Akreditācijas datu noslēpumi'), never],
                [x('Private signing keys', 'Закрытые ключи подписи', 'Privātās parakstīšanas atslēgas'), never],
                [x('Secrets of services and recipients', 'Секреты сервисов и получателей', 'Pakalpojumu un saņēmēju noslēpumi'), never],
              ],
            },
          ],
        },
        { kind: 'text', text: x('The file is kept for 24 hours and then deleted.', 'Файл хранится 24 часа, затем удаляется.', 'Fails tiek glabāts 24 stundas un pēc tam dzēsts.') },
      ],
      acts: { export: x('Create the export', 'Создать выгрузку', 'Izveidot eksportu') },
      extra: [{ text: x('Import a file', 'Импортировать файл', 'Importēt failu'), href: w.state('import'), kind: 'quiet' }],
    }),
    exported: () => ({
      title: x('The export is ready', 'Выгрузка готова', 'Eksports ir gatavs'),
      frame,
      lead: x('The file is kept until the time below and then deleted. It holds no secret.', 'Файл хранится до указанного ниже времени, затем удаляется. Секретов в нём нет.', 'Fails tiek glabāts līdz zemāk norādītajam laikam un pēc tam dzēsts. Noslēpumu tajā nav.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.file, file],
            [x('Digest', 'Дайджест', 'Kontrolsumma'), { text: 'sha256:3e7b…d150', code: true }],
            [x('Created', 'Создан', 'Izveidots'), [d.now, STAFF.admin]],
            [x('Kept until', 'Хранится до', 'Glabājas līdz'), [x('30 Dec 2026, 14:10 EET', '30 декабря 2026, 14:10 EET', '2026. gada 30. decembrim, 14:10 EET'), x('24 hours from now', 'ещё 24 часа', 'vēl 24 stundas')]],
          ],
        },
        {
          kind: 'table',
          caption: x('What the file holds', 'Что в файле', 'Kas ir failā'),
          head: [x('Part', 'Часть', 'Daļa'), x('Contents', 'Содержимое', 'Saturs')],
          rows: [
            { cells: [x('Services', 'Сервисы', 'Pakalpojumi'), `${SERVICES.stores.name}, ${SERVICES.air.name}, ${SERVICES.hotel.name}`] },
            { cells: [x('Manifests', 'Манифесты', 'Manifesti'), x('Every version: up to 4, 7 and 2', 'Все версии: до 4, 7 и 2', 'Visas versijas: līdz 4., 7. un 2.')] },
            { cells: [x('Policies', 'Политики', 'Politikas'), x(`${t.policy}: versions 1 to 6 and draft 7`, `${t.policy}: версии с 1 по 6 и черновик 7`, `${t.policy}: 1.–6. versija un 7. melnraksts`)] },
            { cells: [x('Members and roles', 'Участники и роли', 'Dalībnieki un lomas'), x('5 members, 7 roles', '5 участников, 7 ролей', '5 dalībnieki, 7 lomas')] },
            { cells: [x('History', 'История', 'Vēsture'), x('Audit log and receipts with their signatures', 'Журнал аудита и квитанции с подписями', 'Audita žurnāls un kvītis ar parakstiem')] },
            { cells: [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('None', 'Нет', 'Nav'), withheld: true }] },
          ],
        },
      ],
      acts: { import: x('Go to import', 'Перейти к импорту', 'Pāriet uz importu') },
    }),
    import: () => ({
      title: x('Import a configuration', 'Импорт конфигурации', 'Konfigurācijas imports'),
      frame,
      lead: x(
        'This is a self-hosted installation: choose the file exported from the managed cloud. A move back to the cloud uses the same file and the same steps.',
        'Вы в своей установке: выберите файл, выгруженный из управляемого облака. Переезд обратно в облако идёт с тем же файлом и теми же шагами.',
        'Šī ir pašu instalācija: izvēlieties failu, kas eksportēts no pārvaldīta mākoņa. Pārcelšanās atpakaļ uz mākoni notiek ar to pašu failu un tiem pašiem soļiem.',
      ),
      blocks: [
        {
          kind: 'form',
          action: w.to('upload'),
          submit: x('Check the file', 'Проверить файл', 'Pārbaudīt failu'),
          cancel: { text: t.cancel, href: w.state('export'), kind: 'quiet' },
          fields: [{ name: 'file', label: x('Export file', 'Файл выгрузки', 'Eksporta fails'), type: 'file', required: true, hint: x('Nothing is applied at this step. You see what will be imported first.', 'На этом шаге ничего не применяется. Сначала вы увидите, что будет импортировано.', 'Šajā solī nekas netiek piemērots. Vispirms redzēsiet, kas tiks importēts.') }],
        },
      ],
    }),
    'import-review': () => ({
      title: x('Review the import', 'Проверка импорта', 'Importa pārskatīšana'),
      frame,
      lead: x(
        'Every identifier and every signed record stays as it was. 2 items conflict with what this installation already has, and nothing is applied yet.',
        'Все идентификаторы и все подписанные записи остаются прежними. 2 элемента конфликтуют с тем, что уже есть в этой установке, и пока ничего не применено.',
        'Visi identifikatori un visi parakstītie ieraksti paliek tādi paši. 2 vienības konfliktē ar to, kas šajā instalācijā jau ir, un vēl nekas nav piemērots.',
      ),
      marks: [
        [x('Identifiers', 'Идентификаторы', 'Identifikatori'), { text: x('Preserved', 'Сохранены', 'Saglabāti'), tone: 'held' }],
        [x('Evidence', 'Доказательства', 'Pierādījumi'), { text: x('Signatures verified', 'Подписи проверены', 'Paraksti pārbaudīti'), tone: 'held' }],
        [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('Not in the file', 'В файле нет', 'Failā nav'), tone: 'held' }],
        [x('Conflicts', 'Конфликты', 'Konflikti'), { text: x('2, resolved below', '2, решение ниже', '2, risinājums zemāk'), tone: 'held' }],
      ],
      blocks: [
        { kind: 'head', text: x('2 conflicts and what the import does with each', '2 конфликта и что импорт делает с каждым', '2 konflikti un ko imports dara ar katru') },
        {
          kind: 'parts',
          items: [
            {
              title: x('Member', 'Участник', 'Dalībnieks'),
              status: { text: x('Merged into one', 'Объединяется в одного', 'Apvienots vienā'), tone: 'held' },
              rows: [
                [x('Address', 'Адрес', 'Adrese'), mail(STAFF.owner)],
                [inFile, t.roles.owner],
                [hereNow, x('Owner who set up this installation', 'Владелец, создавший эту установку', 'Īpašnieks, kas izveidoja šo instalāciju')],
                [happens, x('One member. The local sign-in stays.', 'Один участник. Локальный вход остаётся.', 'Viens dalībnieks. Vietējā pierakstīšanās paliek.')],
              ],
            },
            {
              title: x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs'),
              status: { text: x('Imported one skipped', 'Импортируемый пропущен', 'Importētais izlaists'), tone: 'held' },
              rows: [
                [x('Address', 'Адрес', 'Adrese'), { text: OPS_IDS.recipientOk, code: true }],
                [inFile, x('Event recipient in Test', 'Получатель событий в тестовой среде', 'Notikumu saņēmējs testa vidē')],
                [hereNow, x('The same address is registered', 'Тот же адрес уже зарегистрирован', 'Tā pati adrese jau ir reģistrēta')],
                [happens, x('The local one stays, the imported one is skipped.', 'Локальный остаётся, импортируемый пропускается.', 'Vietējais paliek, importētais tiek izlaists.')],
              ],
            },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [t.file, file],
            [x('Operation of the flight', 'Операция с рейсом', 'Lidojuma operācija'), [{ text: IDS.operation, code: true }, x('the same identifier here', 'здесь тот же идентификатор', 'šeit tas pats identifikators')]],
            [x('Its receipt', 'Её квитанция', 'Tās kvīts'), [{ text: IDS.receipt, code: true }, x('signature verified with key', 'подпись проверена ключом', 'paraksts pārbaudīts ar atslēgu'), { text: IDS.key, code: true }]],
            [x('Audit log', 'Журнал аудита', 'Audita žurnāls'), x('Imported whole, in the same order, and never edited', 'Импортируется целиком, в том же порядке, и не редактируется', 'Tiek importēts viss, tajā pašā secībā, un netiek labots')],
          ],
        },
      ],
      acts: { apply: x('Apply the import', 'Применить импорт', 'Piemērot importu') },
    }),
    'secrets-required': () => ({
      title: x('Set the secrets again', 'Задайте секреты заново', 'Iestatiet noslēpumus no jauna'),
      frame,
      lead: x(
        'The configuration is imported. Secrets are never transferred, so each one below must be set in this installation before what uses it can work.',
        'Конфигурация импортирована. Секреты никогда не переносятся, поэтому каждый из перечисленных нужно задать в этой установке, иначе то, что от него зависит, не заработает.',
        'Konfigurācija ir importēta. Noslēpumi nekad netiek pārnesti, tāpēc katrs zemāk minētais jāiestata šajā instalācijā, citādi tas, kas to izmanto, nedarbosies.',
      ),
      blocks: [
        {
          kind: 'table',
          caption: x('5 secret references without a value here', '5 ссылок на секрет без значения в этой установке', '5 atsauces uz noslēpumu bez vērtības šeit'),
          head: [x('Secret reference', 'Ссылка на секрет', 'Atsauce uz noslēpumu'), x('Used by', 'Кем используется', 'Kas to izmanto'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            secret('stores-desk/api-token', SERVICES.stores.name),
            secret('linnet-air/sdk-secret', SERVICES.air.name),
            secret('hotel-linden/plugin-secret', SERVICES.hotel.name),
            secret('recipients/hooks-signing', x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs')),
            secret('receipts/signing-key', x('Signing of new receipts', 'Подпись новых квитанций', 'Jaunu kvīšu parakstīšana')),
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Credentials', 'Учётные данные', 'Akreditācijas dati'), x('Not imported. Create new ones here: each secret is shown once, when it is created.', 'Не импортируются. Создайте здесь новые: секрет каждого показывается один раз, при создании.', 'Netiek importēti. Izveidojiet šeit jaunus: katra noslēpums tiek parādīts vienreiz, izveidošanas brīdī.')],
            [x('Old receipts', 'Старые квитанции', 'Vecās kvītis'), x('Still verify: the public part of the old key is in the file.', 'Проверяются по-прежнему: открытая часть старого ключа есть в файле.', 'Joprojām pārbaudāmas: vecās atslēgas publiskā daļa ir failā.')],
            [x('Where to set a secret', 'Где задать секрет', 'Kur iestatīt noslēpumu'), x('In the section of the service, recipient or key that uses it. A value is never shown again.', 'В разделе сервиса, получателя или ключа, который его использует. Значение больше не показывается.', 'Tā pakalpojuma, saņēmēja vai atslēgas sadaļā, kas to izmanto. Vērtība vairs netiek rādīta.')],
          ],
        },
      ],
      acts: { done: { text: x('Finish the import', 'Завершить импорт', 'Pabeigt importu'), off: x('Set the five secrets first', 'Сначала задайте пять секретов', 'Vispirms iestatiet piecus noslēpumus') } },
    }),
    imported: () => ({
      title: x('The import is finished', 'Импорт завершён', 'Imports ir pabeigts'),
      frame,
      lead: x(
        `${ORG.name} now runs on this self-hosted installation. It needs no cloud account, no license check and no billing to work.`,
        `${ORG.name} теперь работает в своей установке. Для работы ей не нужны ни учётная запись облака, ни проверка лицензии, ни биллинг.`,
        `${ORG.name} tagad darbojas šajā pašu instalācijā. Darbam tai nav vajadzīgs ne mākoņa konts, ne licences pārbaude, ne norēķini.`,
      ),
      marks: [
        [x('Configuration', 'Конфигурация', 'Konfigurācija'), { text: x('Imported', 'Импортирована', 'Importēta'), tone: 'held' }],
        [x('Identifiers and evidence', 'Идентификаторы и доказательства', 'Identifikatori un pierādījumi'), { text: x('Preserved', 'Сохранены', 'Saglabāti'), tone: 'held' }],
        [x('Secrets', 'Секреты', 'Noslēpumi'), { text: x('Set here', 'Заданы здесь', 'Iestatīti šeit'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Receipts issued in the cloud', 'Квитанции, выданные в облаке', 'Mākonī izdotās kvītis'), x('Verify here and offline, without the cloud', 'Проверяются здесь и автономно, без облака', 'Pārbaudāmas šeit un bezsaistē, bez mākoņa')],
            [x('The organization in the cloud', 'Организация в облаке', 'Organizācija mākonī'), x('Unchanged. It is closed there, by its owner, when you decide.', 'Не изменена. Её закрывает там владелец, когда вы решите.', 'Nav mainīta. To tur slēdz īpašnieks, kad jūs izlemjat.')],
            [x('The way back', 'Обратный путь', 'Ceļš atpakaļ'), x('The same export and import, in the other direction', 'Те же выгрузка и импорт в обратную сторону', 'Tas pats eksports un imports pretējā virzienā')],
          ],
        },
      ],
      acts: { services: x('Open services', 'Открыть сервисы', 'Atvērt pakalpojumus') },
    }),
    'import-invalid': () => ({
      title: x('Import a configuration', 'Импорт конфигурации', 'Konfigurācijas imports'),
      frame,
      top: [
        {
          kind: 'notice',
          alert: true,
          title: x('This file cannot be imported', 'Этот файл нельзя импортировать', 'Šo failu nevar importēt'),
          text: x('Nothing was applied and this installation is unchanged.', 'Ничего не применено, установка не изменилась.', 'Nekas nav piemērots, un instalācija nav mainīta.'),
        },
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [t.file, file],
            [x('Format of the file', 'Формат файла', 'Faila formāts'), x('Version 3', 'Версия 3', '3. versija')],
            [x('This installation reads', 'Эта установка читает', 'Šī instalācija lasa'), x('Versions 1 and 2', 'Версии 1 и 2', '1. un 2. versiju')],
            [x('What to do', 'Что делать', 'Ko darīt'), x('Update this installation, or export again from an installation of the same version.', 'Обновите эту установку или сделайте выгрузку из установки той же версии.', 'Atjauniniet šo instalāciju vai eksportējiet vēlreiz no tās pašas versijas instalācijas.')],
            [t.changed, t.nothing],
          ],
        },
      ],
      acts: { back: { text: x('Choose another file', 'Выбрать другой файл', 'Izvēlēties citu failu'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const production: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const d = when(locale);
  const frame = o.frame(STAFF.owner);
  const title = x('Enable production', 'Включение рабочей среды', 'Darba vides ieslēgšana');
  const address = x('Address', 'Адрес', 'Adrese');
  const manifest = (n: number, said: string) => x(`Manifest version ${n}: ${said}`, `Манифест версии ${n}: ${said}`, `Manifesta ${n}. versija: ${said}`);
  const passed = x('passed', 'пройден', 'izturēts');
  // The moment this page read each prerequisite.
  const checked: [string, Cell] = [x('Checked', 'Проверено', 'Pārbaudīts'), '14:09 EET'];
  // Each prerequisite keeps its own ring. links: where a missing one is put right.
  const checks = (links?: { tests: string; recipients: string }): Block => ({
    kind: 'parts',
    items: [
      {
        title: x('Contract tests', 'Контрактные тесты', 'Līguma testi'),
        status: links
          ? { text: x('1 not passed', '1 не пройден', '1 nav izturēts'), tone: 'alert' }
          : { text: x('2 passed, 1 has nothing to check', '2 пройдены, 1 проверять нечего', '2 izturēti, 1 nav ko pārbaudīt'), tone: 'held' },
        rows: [
          [SERVICES.stores.name, manifest(SERVICES.stores.manifest, passed)],
          [SERVICES.air.name, manifest(SERVICES.air.manifest, links ? x('no passed test', 'пройденного теста нет', 'nav izturēta testa') : passed)],
          [SERVICES.hotel.name, x('Read only: write is not enabled, nothing to test', 'Только чтение: запись не включена, проверять нечего', 'Tikai lasīšana: rakstīšana nav ieslēgta, nav ko testēt')],
          checked,
          ...(links ? [[x('To put it right', 'Как исправить', 'Kā to labot'), { text: x('Open the tests', 'Открыть тесты', 'Atvērt testus'), href: links.tests }] as [string, Cell]] : []),
        ],
      },
      {
        title: x('Event recipient', 'Получатель событий', 'Notikumu saņēmējs'),
        status: links ? { text: x('Isolated', 'Изолирован', 'Izolēts'), tone: 'alert' } : { text: x('Acknowledged', 'Подтверждено получателем', 'Saņēmējs apstiprināja'), tone: 'held' },
        rows: links
          ? [
              [address, { text: OPS_IDS.recipientBad, code: true }],
              [x('Why', 'Почему', 'Kāpēc'), x('It answers 200 without the acknowledgement contract, and no other recipient is registered.', 'Отвечает 200 без контракта подтверждения, а других получателей нет.', 'Atbild 200 bez apstiprinājuma līguma, un cita saņēmēja nav.')],
              checked,
              [x('To put it right', 'Как исправить', 'Kā to labot'), { text: x('Event recipients', 'Получатели событий', 'Notikumu saņēmēji'), href: links.recipients }],
            ]
          : [
              [address, { text: OPS_IDS.recipientOk, code: true }],
              [x('Test event', 'Тестовое событие', 'Testa notikums'), x('Acknowledged with a matching digest', 'Подтверждено с совпавшим дайджестом', 'Apstiprināts ar sakrītošu kontrolsummu')],
              checked,
            ],
      },
      {
        title: x('Policy', 'Политика', 'Politika'),
        status: { text: x('Version 6 published', 'Версия 6 опубликована', '6. versija publicēta'), tone: 'held' },
        rows: [
          [t.version(POLICY.published), x(`${t.policy}: in force, goes to Live`, `${t.policy}: действует, переходит в рабочую среду`, `${t.policy}: spēkā, pāriet uz darba vidi`)],
          [t.version(POLICY.draft), x(`Waits for the second person since ${AT.asked} EET. It does not go to Live.`, `Ждёт второго человека с ${AT.asked} EET. В рабочую среду не переходит.`, `Gaida otru cilvēku kopš ${AT.asked} EET. Uz darba vidi nepāriet.`)],
          checked,
        ],
      },
      {
        title: x('Receipt signing key', 'Ключ подписи квитанций', 'Kvīšu parakstīšanas atslēga'),
        status: { text: x('Active', 'Активен', 'Aktīva'), tone: 'held' },
        rows: [[x('Key', 'Ключ', 'Atslēga'), { text: IDS.key, code: true }], checked],
      },
    ],
  });
  const lead = x(
    'All four prerequisites hold. Production is switched on separately from Test and starts without secrets and without decisions.',
    'Все четыре условия выполнены. Рабочая среда включается отдельно от тестовой и начинает без секретов и без решений.',
    'Visi četri priekšnosacījumi ir izpildīti. Darba vidi ieslēdz atsevišķi no testa vides, un tā sākas bez noslēpumiem un bez lēmumiem.',
  );
  const states: Record<string, () => AppSpec> = {
    checklist: () => ({ title, frame, lead, blocks: [checks()], acts: { continue: x('Review and enable', 'Проверить и включить', 'Pārskatīt un ieslēgt') } }),
    blocked: () => ({
      title: x('Production is not ready', 'Рабочая среда не готова', 'Darba vide nav gatava'),
      frame,
      lead: x('2 of 4 prerequisites are missing, so production cannot be enabled yet. Nothing was switched on.', 'Не выполнены 2 условия из 4, поэтому рабочую среду пока включить нельзя. Ничего не включено.', 'Nav izpildīti 2 no 4 priekšnosacījumiem, tāpēc darba vidi vēl nevar ieslēgt. Nekas nav ieslēgts.'),
      blocks: [checks({ tests: w.to('tests'), recipients: w.to('recipients') })],
    }),
    confirm: () => ({
      title,
      frame,
      lead,
      blocks: [checks()],
      dialog: {
        title: x(`Enable production for ${ORG.name}?`, `Включить рабочую среду для ${ORG.name}?`, `Ieslēgt darba vidi organizācijai ${ORG.name}?`),
        text: x(
          'This needs the right production.enable, which only the owner has. Live starts with the configuration of Test and nothing else.',
          'Для этого нужно право production.enable, оно есть только у владельца. Рабочая среда начинает с конфигурации тестовой и больше ни с чем.',
          'Tam vajadzīgas tiesības production.enable, kas ir tikai īpašniekam. Darba vide sākas ar testa vides konfigurāciju un neko citu.',
        ),
        ends: [
          [x('Services and manifests', 'Сервисы и манифесты', 'Pakalpojumi un manifesti'), x('Copied to Live', 'Копируются в рабочую среду', 'Tiek kopēti uz darba vidi')],
          [t.policy, x('Version 6 goes to Live. Version 7 waits for approval and stays out.', 'В рабочую среду переходит версия 6. Версия 7 ждёт согласования и не переходит.', 'Uz darba vidi pāriet 6. versija. 7. versija gaida saskaņojumu un nepāriet.')],
          [x('Write', 'Запись', 'Rakstīšana'), x('Not enabled by this: off for every service in Live', 'Этим не включается: выключена для каждого сервиса в рабочей среде', 'Ar šo netiek ieslēgta: darba vidē izslēgta katram pakalpojumam')],
          [x('Switching off again', 'Выключить снова', 'Izslēgt atkal'), x('The owner can switch Live off later. What was done in Live stays in history.', 'Владелец может выключить рабочую среду позже. Сделанное в ней остаётся в истории.', 'Īpašnieks vēlāk var izslēgt darba vidi. Tajā paveiktais paliek vēsturē.')],
          [x('Secrets and credentials', 'Секреты и учётные данные', 'Noslēpumi un akreditācijas dati'), x('Not copied: set each in Live', 'Не копируются: задайте каждый в рабочей среде', 'Netiek kopēti: iestatiet katru darba vidē')],
          [x('Decisions, consents and grants', 'Решения, согласия и поручения', 'Lēmumi, piekrišanas un pilnvarojumi'), x('Not copied: each is given again in Live', 'Не копируются: каждое даётся в рабочей среде заново', 'Netiek kopēti: katrs darba vidē tiek dots no jauna')],
          [x('Test', 'Тестовая среда', 'Testa vide'), x('Keeps working, unchanged', 'Работает дальше без изменений', 'Turpina darboties bez izmaiņām')],
        ],
      },
      acts: { enable: { text: x('Enable production', 'Включить рабочую среду', 'Ieslēgt darba vidi'), kind: 'ink' } },
      extra: [{ text: x('Not now', 'Не сейчас', 'Ne tagad'), href: w.state('checklist'), kind: 'quiet', focus: true }],
    }),
    enabled: () => ({
      title: x('Production is enabled', 'Рабочая среда включена', 'Darba vide ir ieslēgta'),
      frame: o.frame(STAFF.owner, 'live'),
      lead: x(
        'Live has the configuration of Test and nothing else: no secret, no decision and no operation yet.',
        'В рабочей среде конфигурация тестовой и больше ничего: пока ни секретов, ни решений, ни операций.',
        'Darba vidē ir testa vides konfigurācija un nekas cits: vēl nav ne noslēpumu, ne lēmumu, ne operāciju.',
      ),
      marks: [
        [t.live, { text: x('Enabled', 'Включена', 'Ieslēgta'), tone: 'lit' }],
        [t.test, { text: x('Unchanged', 'Без изменений', 'Bez izmaiņām'), tone: 'held' }],
      ],
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Enabled by', 'Кто включил', 'Kas ieslēdza'), STAFF.owner],
            [x('When', 'Когда', 'Kad'), d.now],
            [x('Recorded', 'Записано', 'Ierakstīts'), x('In the audit log of the organization', 'В журнале аудита организации', 'Organizācijas audita žurnālā')],
            [x('Next in Live', 'Дальше в рабочей среде', 'Tālāk darba vidē'), x('Set the secrets and create credentials. Write stays off for each service until the owner enables it.', 'Задайте секреты и создайте учётные данные. Запись для каждого сервиса выключена, пока её не включит владелец.', 'Iestatiet noslēpumus un izveidojiet akreditācijas datus. Rakstīšana katram pakalpojumam ir izslēgta, līdz to ieslēdz īpašnieks.')],
          ],
        },
      ],
      acts: { shell: x('Open Live', 'Открыть рабочую среду', 'Atvērt darba vidi') },
    }),
    forbidden: () => ({
      title: x('Only the owner can enable production', 'Включить рабочую среду может только владелец', 'Darba vidi var ieslēgt tikai īpašnieks'),
      frame: o.frame(),
      lead: x('Your role here is administrator. Nothing was changed and nothing was switched on.', 'Ваша роль здесь — администратор. Ничего не изменено и ничего не включено.', 'Jūsu loma šeit ir administrators. Nekas nav mainīts, un nekas nav ieslēgts.'),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Right needed', 'Нужное право', 'Vajadzīgās tiesības'), { text: 'production.enable', code: true }],
            [x('Who has it', 'У кого оно есть', 'Kam tās ir'), x(`${STAFF.owner}, owner`, `${STAFF.owner}, владелец`, `${STAFF.owner}, īpašnieks`)],
          ],
        },
      ],
      acts: { back: { text: x('Back to services', 'К списку сервисов', 'Pie pakalpojumiem'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

const audit: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const t = words(locale);
  const o = ops(locale);
  const frame = o.frame(STAFF.auditor);
  const title = x('Audit log', 'Журнал аудита', 'Audita žurnāls');
  const toLog = { text: x('Back to the log', 'Назад к журналу', 'Atpakaļ pie žurnāla'), kind: 'quiet' as const };
  const right = (name: string) => x(`Right ${name}`, `Право ${name}`, `Tiesības ${name}`);
  const head = [x('Time', 'Время', 'Laiks'), x('Who', 'Кто', 'Kas'), x('What', 'Что', 'Ko'), x('Basis', 'Основание', 'Pamats'), x('Object, revision', 'Объект, ревизия', 'Objekts, revīzija')];
  const directory = x('Company directory', 'Корпоративный каталог', 'Uzņēmuma direktorijs');
  // A caller that asks for what it cannot reach: one label and one basis, the same for an object that does not exist.
  const unreachable = x('Asked for an object it cannot reach', 'Запрошен недоступный объект', 'Pieprasīts nepieejams objekts');
  const noSuch = x('Refused: no such object or no access', 'Отказ: объекта нет или нет доступа', 'Atteikts: objekta nav vai nav piekļuves');
  const notKept = x('Not kept', 'Не хранится', 'Netiek glabāts');
  const draft7 = x('Policy, draft 7', 'Политика, черновик 7', 'Politika, 7. melnraksts');
  const kept = x(
    'Entries are only added. None is changed or removed, and a correction is a new entry.',
    'Записи только добавляются. Ни одна не меняется и не удаляется, а исправление — это новая запись.',
    'Ieraksti tiek tikai pievienoti. Neviens netiek mainīts vai dzēsts, un labojums ir jauns ieraksts.',
  );
  const revoked = x(`Revoked issue ${UNIT.issue}`, `Отозвана выдача ${UNIT.issue}`, `Atsaukta izsniegšana ${UNIT.issue}`);
  const contract = x(`Contract ${SERVICES.stores.action}, manifest version ${SERVICES.stores.manifest}`, `Контракт ${SERVICES.stores.action}, манифест версии ${SERVICES.stores.manifest}`, `Līgums ${SERVICES.stores.action}, manifesta ${SERVICES.stores.manifest}. versija`);
  // One row: the moment, who, what, on what basis, and the object with its revision after it. keys: what a filter matches.
  const rows = (href?: string): Row[] => {
    const row = (time: string, who: Cell, what: string, basis: string, object: Cell, actor: string, kind: string, type: string): Row => ({ cells: [{ text: time, href }, who, what, basis, object], keys: { actor, object: kind, type } });
    return [
      row(AT.viewed, STAFF.auditor, x('Viewed masked fields', 'Просмотр скрытых полей', 'Skatīti maskētie lauki'), right(AUDIT.right), { text: AUDIT.entry, code: true }, 'priya', 'audit', 'read'),
      row(AT.refusedKey, { text: OPS_IDS.credential, code: true }, unreachable, noSuch, notKept, 'service', 'none', 'refused'),
      row(AT.refusedBuy, STAFF.admin, x('Refused: approve a purchase', 'Отказ: согласование покупки', 'Atteikts: pirkuma saskaņošana'), x('No right approvals.decide', 'Нет права approvals.decide', 'Nav tiesību approvals.decide'), { text: IDS.offer, code: true }, 'mara', 'offer', 'refused'),
      row(AT.asked, STAFF.admin, x('Asked to publish version 7', 'Запрошена публикация версии 7', 'Lūgta 7. versijas publicēšana'), right('policies.publish'), draft7, 'mara', 'policy', 'change'),
      row(AT.deactivated, directory, x(`Deactivated ${STAFF.developer}`, `Деактивирован ${STAFF.developer}`, `Deaktivizēts ${STAFF.developer}`), x('SCIM synchronization', 'Синхронизация SCIM', 'SCIM sinhronizācija'), x('Member, rev. 4', 'Участник, рев. 4', 'Dalībnieks, 4. rev.'), 'directory', 'member', 'change'),
      row(AT.simulated, STAFF.admin, x('Ran a simulation of version 7', 'Запущена симуляция версии 7', 'Palaista 7. versijas simulācija'), right('policies.edit'), draft7, 'mara', 'policy', 'read'),
      row(AT.draft, STAFF.admin, x('Saved the policy draft', 'Сохранён черновик политики', 'Saglabāts politikas melnraksts'), right('policies.edit'), draft7, 'mara', 'policy', 'change'),
      row('12:00', STAFF.owner, x('Revoked the agent Atlas', 'Отозван агент Atlas', 'Atsaukts aģents Atlas'), x('Decision of the owner', 'Решение владельца', 'Īpašnieka lēmums'), x(`Agent, rev. ${REVOCATION.revision}`, `Агент, рев. ${REVOCATION.revision}`, `Aģents, ${REVOCATION.revision}. rev.`), 'alex', 'agent', 'change'),
      row(AT.revokedIssue, STAFF.operator, revoked, contract, x('Issue, rev. 2', 'Выдача, рев. 2', 'Izsniegšana, 2. rev.'), 'elin', 'operation', 'change'),
      row(AT.refusedDev, STAFF.developer, unreachable, noSuch, notKept, 'tomas', 'none', 'refused'),
    ];
  };
  const caption = x('Entries of 29 Dec 2026, newest first. Times are EET', 'Записи за 29 декабря 2026, сначала новые. Время EET', '2026. gada 29. decembra ieraksti, jaunākie vispirms. Laiks ir EET');
  const table = (href?: string, paged = false): Block => ({
    kind: 'table',
    caption,
    head,
    rows: rows(href),
    ...(paged
      ? {
          pager: {
            label: x('Pages of the log', 'Страницы журнала', 'Žurnāla lapas'),
            said: x('Rows 1 to 10 of 1,284', 'Строки 1–10 из 1 284', 'Rindas 1.–10. no 1 284'),
            next: { text: x('Next 10', 'Следующие 10', 'Nākamās 10'), href: w.state('list') },
          },
        }
      : {}),
  });
  const filter = (chosen: Record<string, string>, clear: Link): Block => ({
    kind: 'filter',
    cols: 'three',
    label: x('Filter of the audit log', 'Фильтр журнала аудита', 'Audita žurnāla filtrs'),
    fields: [
      {
        name: 'actor',
        label: x('Who', 'Кто', 'Kas'),
        options: [['', x('Everyone', 'Все', 'Visi')], ['alex', STAFF.owner], ['mara', STAFF.admin], ['tomas', STAFF.developer], ['elin', STAFF.operator], ['priya', STAFF.auditor], ['service', t.roles.service], ['directory', directory]],
        value: chosen.actor,
      },
      {
        name: 'object',
        label: x('Object', 'Объект', 'Objekts'),
        options: [
          ['', x('Every object', 'Все объекты', 'Visi objekti')],
          ['policy', x('Policy', 'Политика', 'Politika')],
          ['member', x('Member', 'Участник', 'Dalībnieks')],
          ['offer', x('Offer', 'Предложение', 'Piedāvājums')],
          ['agent', x('Agent', 'Агент', 'Aģents')],
          ['operation', x('Operation', 'Операция', 'Operācija')],
          ['audit', title],
        ],
        value: chosen.object,
      },
      {
        name: 'type',
        label: x('Type', 'Тип', 'Veids'),
        options: [['', x('Every type', 'Все типы', 'Visi veidi')], ['change', x('Change', 'Изменение', 'Izmaiņa')], ['read', x('Reading', 'Чтение', 'Lasīšana')], ['refused', x('Refused request', 'Отклонённый запрос', 'Noraidīts pieprasījums')]],
        value: chosen.type,
      },
    ],
    said: x('{n} of the {all} entries shown here match', 'Подходит записей: {n} из {all} показанных здесь', 'Atbilst {n} no {all} šeit rādītajiem ierakstiem'),
    clear,
    none: { title: x('No events match', 'Нет подходящих событий', 'Neviens notikums neatbilst'), text: x('Nothing was removed from the log. Clear the filters to see every entry.', 'Из журнала ничего не удалено. Сбросьте фильтры, чтобы увидеть все записи.', 'No žurnāla nekas nav dzēsts. Notīriet filtrus, lai redzētu visus ierakstus.'), action: clear },
  });
  const clearText = x('Clear filters', 'Сбросить фильтры', 'Notīrīt filtrus');
  const shared = x('The filters are part of the address, so the same view opens again from a link.', 'Фильтры входят в адрес, поэтому тот же вид откроется по ссылке.', 'Filtri ir adreses daļa, tāpēc to pašu skatu var atvērt no saites.');
  const states: Record<string, () => AppSpec> = {
    list: () => ({
      title,
      frame,
      lead: kept,
      actsAt: 'head',
      acts: { filter: { text: x('Saved view: policy', 'Вид: политика', 'Skats: politika'), kind: 'quiet' } },
      blocks: [filter({}, { text: clearText, href: w.state('list') }), table(w.to('open'), true), o.demo],
    }),
    filtered: () => ({ title, frame, lead: shared, blocks: [filter({ object: 'policy' }, w.link('clear', clearText)), table()] }),
    'filtered-empty': () => ({ title, frame, lead: shared, blocks: [filter({ actor: 'elin', type: 'read' }, w.link('clear', clearText)), table()] }),
    event: () => ({
      title: x('Audit entry', 'Запись аудита', 'Audita ieraksts'),
      crumb: AUDIT.entry,
      frame,
      lead: x(
        'The log stores pseudonyms in place of names. A name is kept apart and can be deleted without touching this entry.',
        'В журнале вместо имён хранятся псевдонимы. Имя хранится отдельно, и его можно удалить, не трогая эту запись.',
        'Žurnālā vārdu vietā glabājas pseidonīmi. Vārds tiek glabāts atsevišķi, un to var dzēst, neskarot šo ierakstu.',
      ),
      blocks: [
        {
          kind: 'facts',
          rows: [
            [x('Recorded', 'Записано', 'Ierakstīts'), t.day(AT.revokedIssue)],
            [x('Who', 'Кто', 'Kas'), [{ text: AUDIT.actor, code: true }, x(`shown as ${STAFF.operator} while that profile is kept`, `показывается как ${STAFF.operator}, пока этот профиль хранится`, `tiek rādīts kā ${STAFF.operator}, kamēr šis profils tiek glabāts`)]],
            [x('What', 'Что', 'Ko'), [revoked, x(`one ${UNIT.item}`, `одна единица: ${UNIT.item}`, `viena vienība: ${UNIT.item}`)]],
            [x('For whom', 'Для кого', 'Kam'), [{ text: AUDIT.subject, code: true }, { text: x('name hidden', 'имя скрыто', 'vārds slēpts'), withheld: true }]],
            [x('Basis', 'Основание', 'Pamats'), contract],
            [x('Revision', 'Ревизия', 'Revīzija'), x('Issue: revision 2, revoked', 'Выдача: ревизия 2, отозвана', 'Izsniegšana: 2. revīzija, atsaukta')],
            [x('Request', 'Запрос', 'Pieprasījums'), { text: UNIT.request, code: true }],
            [x('Entry before it', 'Предыдущая запись', 'Iepriekšējais ieraksts'), [{ text: 'sha256:5d1c…a47e', code: true }, x('its digest is part of this entry', 'её дайджест входит в эту запись', 'tā kontrolsumma ir šī ieraksta daļa')]],
          ],
        },
      ],
      acts: { back: toLog },
    }),
    'sensitive-view': () => ({
      title: x('Masked fields of an entry', 'Скрытые поля записи', 'Ieraksta maskētie lauki'),
      crumb: AUDIT.entry,
      frame,
      lead: x(
        'These fields stay hidden until a person with the right gives a reason. Your view is itself an entry of this log.',
        'Эти поля скрыты, пока человек с нужным правом не укажет причину. Ваш просмотр сам стал записью этого журнала.',
        'Šie lauki ir slēpti, līdz cilvēks ar vajadzīgajām tiesībām norāda iemeslu. Jūsu skatījums pats ir šī žurnāla ieraksts.',
      ),
      top: [
        {
          kind: 'notice',
          title: x('Your view was recorded', 'Ваш просмотр записан', 'Jūsu skatījums ir ierakstīts'),
          text: x(
            `Entry ${AUDIT.view}, ${t.day(AT.viewed)}: who looked, which fields and why. The owner and the administrators can read it.`,
            `Запись ${AUDIT.view}, ${t.day(AT.viewed)}: кто смотрел, какие поля и зачем. Её могут прочитать владелец и администраторы.`,
            `Ieraksts ${AUDIT.view}, ${t.day(AT.viewed)}: kas skatījās, kurus laukus un kāpēc. To var lasīt īpašnieks un administratori.`,
          ),
        },
      ],
      blocks: [
        {
          kind: 'table',
          caption: x(`Fields of entry ${AUDIT.entry}`, `Поля записи ${AUDIT.entry}`, `Ieraksta ${AUDIT.entry} lauki`),
          head: [x('Field', 'Поле', 'Lauks'), x('Value', 'Значение', 'Vērtība'), x('State', 'Состояние', 'Stāvoklis')],
          rows: [
            { cells: [x('Employee', 'Сотрудник', 'Darbinieks'), STAFF.employee, x('Shown to you on this page only', 'Показано вам только на этой странице', 'Rādīts jums tikai šajā lapā')] },
            { cells: [x('Work email', 'Рабочая почта', 'Darba e-pasts'), mail(STAFF.employee), x('Shown to you on this page only', 'Показано вам только на этой странице', 'Rādīts jums tikai šajā lapā')] },
            { cells: [x('Request', 'Запрос', 'Pieprasījums'), { text: UNIT.request, code: true }, x('Never hidden', 'Не скрывается', 'Nekad nav slēpts')] },
            { cells: [x('Text of the request', 'Текст запроса', 'Pieprasījuma teksts'), { text: x('Not stored in the log', 'В журнале не хранится', 'Žurnālā netiek glabāts'), withheld: true }, x('Nobody can open it here', 'Здесь его не откроет никто', 'Šeit to neviens nevar atvērt')] },
          ],
        },
        {
          kind: 'facts',
          rows: [
            [x('Right used', 'Использованное право', 'Izmantotās tiesības'), { text: AUDIT.right, code: true }],
            [x('Reason you gave', 'Указанная вами причина', 'Jūsu norādītais iemesls'), x(`Check of the revoked issue ${UNIT.issue}`, `Проверка отозванной выдачи ${UNIT.issue}`, `Atsauktās izsniegšanas ${UNIT.issue} pārbaude`)],
            [x('Without a reason', 'Без причины', 'Bez iemesla'), x('The fields stay masked and nothing is recorded as seen', 'Поля остаются скрытыми, и просмотр не записывается', 'Lauki paliek maskēti, un skatījums netiek ierakstīts')],
          ],
        },
      ],
      acts: { back: toLog },
    }),
    'denied-attempts': () => {
      const key = x('Service credential', 'Ключ доступа сервиса', 'Pakalpojuma piekļuves atslēga');
      return {
        title: x('Refused requests', 'Отклонённые запросы', 'Noraidītie pieprasījumi'),
        frame,
        lead: x(
          'A request for something the caller cannot reach is refused and recorded. The answer is the same when the object does not exist and when the caller has no access to it.',
          'Запрос к тому, что вызывающему недоступно, отклоняется и записывается. Ответ один и тот же, когда объекта нет и когда к нему нет доступа.',
          'Pieprasījums pēc tā, kas izsaucējam nav pieejams, tiek noraidīts un ierakstīts. Atbilde ir tā pati gan tad, ja objekta nav, gan tad, ja tam nav piekļuves.',
        ),
        blocks: [
          {
            kind: 'table',
            caption: x(
              `3 entries “${unreachable}” of 28 and 29 Dec 2026. Each caller got the answer “Not available”. Times are EET`,
              `3 записи «${unreachable}» за 28 и 29 декабря 2026. Каждый вызывающий получил ответ «Недоступно». Время EET`,
              `3 ieraksti „${unreachable}” 2026. gada 28. un 29. decembrī. Katrs izsaucējs saņēma atbildi „Nav pieejams”. Laiks ir EET`,
            ),
            head: [x('Time', 'Время', 'Laiks'), x('Who', 'Кто', 'Kas'), x('Caller', 'Вызывающий', 'Izsaucējs')],
            rows: [
              { cells: [x(`29 Dec, ${AT.refusedKey}`, `29 декабря, ${AT.refusedKey}`, `29. decembrī, ${AT.refusedKey}`), { text: OPS_IDS.credential, code: true }, key] },
              { cells: [x(`29 Dec, ${AT.refusedDev}`, `29 декабря, ${AT.refusedDev}`, `29. decembrī, ${AT.refusedDev}`), STAFF.developer, x('Member, developer', 'Участник, разработчик', 'Dalībnieks, izstrādātājs')] },
              { cells: [x('28 Dec, 16:30', '28 декабря, 16:30', '28. decembrī, 16:30'), { text: OPS_IDS.credentialOld, code: true }, { text: key, note: x('replaced on 29 Dec', 'заменён 29 декабря', 'nomainīta 29. decembrī') }] },
            ],
          },
          {
            kind: 'facts',
            rows: [
              [x('Basis', 'Основание', 'Pamats'), noSuch],
              [x('What the entry keeps', 'Что хранит запись', 'Ko ieraksts glabā'), x('Who asked, when, with which credential, and the answer', 'Кто запросил, когда, с каким ключом доступа и какой получил ответ', 'Kas pieprasīja, kad, ar kuru piekļuves atslēgu un kādu atbildi saņēma')],
              [x('What it never keeps', 'Чего в ней никогда нет', 'Ko tas nekad neglabā'), { text: x('Which object was asked for, and whether it exists', 'Какой объект запрошен и существует ли он', 'Kurš objekts pieprasīts un vai tas pastāv'), withheld: true }],
            ],
          },
          o.demo,
        ],
        acts: { back: toLog },
      };
    },
  };
  return states[state]?.();
};

export const d05c: Record<string, Entry> = {
  'D05-MEMBERS': { build: members, frame: 'console', nav: 'members', base: 'list', noun: ['the members', 'участники', 'dalībnieki'], part: ['The last sign-in of each member', 'последний вход каждого участника', 'katra dalībnieka pēdējā pierakstīšanās'] },
  'D05-ROLES': { build: roles, frame: 'console', nav: 'roles', base: 'matrix', noun: ['the roles', 'роли', 'lomas'], part: ['The list of who holds each role', 'список тех, у кого есть каждая роль', 'saraksts, kam ir katra loma'] },
  'D05-POLICIES': { build: policies, frame: 'console', nav: 'policies', base: 'list', noun: ['the policy versions', 'версии политики', 'politikas versijas'], part: ['The authors of the versions', 'авторы версий', 'versiju autori'] },
  'D05-POLICY-EDIT': { build: policyEdit, frame: 'console', nav: 'policies', base: 'editing', noun: ['the policy draft', 'черновик политики', 'politikas melnraksts'], part: ['The published version', 'опубликованная версия', 'publicētā versija'] },
  'D05-POLICY-SIM': { build: policySim, frame: 'console', nav: 'policies', base: 'ready', noun: ['the simulation', 'симуляция', 'simulācija'], part: ['The synthetic sample', 'синтетическая выборка', 'sintētiskā izlase'] },
  'D05-POLICY-PUBLISH': { build: policyPublish, frame: 'console', nav: 'policies', base: 'confirm', noun: ['the publication', 'публикация', 'publicēšana'], part: ['The result of the simulation', 'результат симуляции', 'simulācijas rezultāts'] },
  'D05-CONFIG-TRANSFER': { build: transfer, frame: 'console', nav: 'transfer', base: 'export', noun: ['the configuration transfer', 'перенос конфигурации', 'konfigurācijas pārnešana'], part: ['The list of what is exported', 'список того, что выгружается', 'eksportējamā saraksts'] },
  'D05-PRODUCTION': { build: production, frame: 'console', nav: 'production', base: 'checklist', noun: ['the prerequisites of production', 'условия включения рабочей среды', 'darba vides priekšnosacījumi'], part: ['The state of the contract tests', 'состояние контрактных тестов', 'līguma testu stāvoklis'] },
  'D05-AUDIT': { build: audit, frame: 'console', nav: 'audit', base: 'list', noun: ['the audit log', 'журнал аудита', 'audita žurnāls'], part: ['The entries of the last hour', 'записи за последний час', 'pēdējās stundas ieraksti'] },
};
