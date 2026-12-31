// Benchmarks. No result is published, so the method is the page; the other states show the layout of a report on demonstration data,
// and every figure carries the word.
import type { Locale } from '../../system/shared/fixture';
import { SERIES, PAIRS } from '../bench';
import { to } from '../routes';
import { facts, say3, type Block, type Build, type Cell, type Field, type Link, type Row, type Section } from '../spec';

const B = 'D03-BENCHMARKS';
export const benchmarks: Build = (state, locale) => {
  const x = say3(locale);
  const demo = x('demo', 'демо', 'demo');
  const n = (value: number | string, unit = ''): Cell => ({ text: `${value}${unit ? `\u00a0${unit}` : ''}`, demo });
  const ms = x('ms', 'мс', 'ms');
  const go = (id: string, text: string, kind?: Link['kind']): Link => ({ text, href: to(locale, `${B}/${id}`), kind });
  const method = go('methodology', x('Methodology', 'Методика', 'Metodika'), 'quiet');
  const raw = go('raw', x('Raw data', 'Исходные данные', 'Izejas dati'));
  const report = go('report', x('Back to the report', 'Назад к отчёту', 'Atpakaļ pie pārskata'), 'quiet');
  const label: Block = { kind: 'text', sim: true, text: x('Demonstration data. Not measured, not a published result.', 'Демонстрационные данные. Не измерены и не опубликованы как результат.', 'Demonstrācijas dati. Nav mērīti un nav publicēts rezultāts.') };
  const side = { ours: 'PactLatch', control: x('Control', 'Контроль', 'Kontrole') };
  const controls = { equivalent: x('Equivalent control', 'Эквивалентный контроль', 'Ekvivalenta kontrole'), separate: x('Separate sending', 'Раздельная отправка', 'Atsevišķa sūtīšana') };
  const modes = { warm: x('Warm', 'Прогретый', 'Iesildīts'), cold: x('Cold', 'Холодный', 'Auksts') };
  const head = [x('Series', 'Серия', 'Sērija'), `p50, ${ms}`, `p95, ${ms}`, `p99, ${ms}`, x('Pairs', 'Пары', 'Pāri')];
  const rows = (list = SERIES): Row[] =>
    list.map((s) => ({ keys: { mode: s.mode, control: s.control, load: s.profile }, cells: [`${s.profile}, ${modes[s.mode]}, ${s.side === 'ours' ? side.ours : controls[s.control]}`, n(s.p50), n(s.p95), n(s.p99), n(s.pairs)] }));
  const latency = (chosen: Record<string, string>): Section => {
    const field = (name: string, text: string, options: [string, string][]): Field => ({ name, label: text, options, value: chosen[name] });
    const any: [string, string] = ['', x('Any', 'Любой', 'Jebkurš')];
    return {
      id: 'latency',
      title: x('Latency', 'Задержка', 'Latentums'),
      lead: x('From the first group queued to the last confirmed result.', 'От постановки первой группы до последнего подтверждённого результата.', 'No pirmās grupas ierindošanas līdz pēdējam apstiprinātajam rezultātam.'),
      blocks: [
        {
          kind: 'filter',
          cols: 'three',
          label: x('Choose the series', 'Выбор серий', 'Izvēlieties sērijas'),
          fields: [
            field('load', x('Load', 'Нагрузка', 'Slodze'), [any, ['F1', 'F1'], ['F3', 'F3']]),
            field('mode', x('Mode', 'Режим', 'Režīms'), [any, ...Object.entries(modes)] as [string, string][]),
            field('control', x('Control', 'Контроль', 'Kontrole'), [any, ...Object.entries(controls)] as [string, string][]),
          ],
          said: x('Showing {n} of {all} series', 'Показано серий: {n} из {all}', 'Parādītas {n} no {all} sērijām'),
          clear: { text: x('Show every series', 'Показать все серии', 'Rādīt visas sērijas'), href: to(locale, `${B}/control-switched`) },
          none: { title: x('No such series', 'Такой серии нет', 'Šādas sērijas nav'), text: x('This combination was not run.', 'Это сочетание не запускалось.', 'Šī kombinācija netika palaista.'), action: raw },
        },
        { kind: 'table', caption: x('Latency of both sides, in milliseconds', 'Задержка обеих сторон в миллисекундах', 'Abu pušu latentums milisekundēs'), head, rows: rows(), num: [1, 2, 3, 4] },
        label,
      ],
    };
  };
  const build = facts('stand', { title: x('Build and stand', 'Сборка и стенд', 'Būvējums un stends'), rows: [[x('Build', 'Сборка', 'Būvējums'), { text: '0.0.0-demo', code: true }], [x('Stand', 'Стенд', 'Stends'), x('None: computed, not run', 'Нет: вычислено, не запускалось', 'Nav: aprēķināts, nav palaists')], [x('Repeat share', 'Доля повторов', 'Atkārtojumu daļa'), n('0%')], [x('Added delay', 'Добавленная задержка', 'Pievienotā aizkave'), n(0, ms)]] });

  if (state === 'demo-labeled')
    return {
      title: x('Local demonstration', 'Локальная демонстрация', 'Lokāla demonstrācija'),
      lead: x('Demonstration figures. They show how a report reads and prove nothing.', 'Демонстрационные числа. Они показывают, как читается отчёт, и ничего не доказывают.', 'Demonstrācijas skaitļi. Tie parāda, kā lasāms pārskats, un neko nepierāda.'),
      acts: [go('control-switched', x('Switch the control', 'Сменить контроль', 'Mainīt kontroli'), 'quiet'), raw, { ...method, kind: 'plain' }],
      sections: [
        { id: 'series', title: x('Four series', 'Четыре серии', 'Četras sērijas'), blocks: [{ kind: 'table', caption: x('Demonstration latency, in milliseconds', 'Демонстрационная задержка в миллисекундах', 'Demonstrācijas latentums milisekundēs'), head, rows: rows(SERIES.filter((s) => s.mode === 'warm' && s.control === 'equivalent')), num: [1, 2, 3, 4] }, label] },
        facts('not', { title: x('What this is not', 'Чем это не является', 'Kas tas nav'), rows: [[x('A published result', 'Опубликованный результат', 'Publicēts rezultāts'), x('No. None exists yet', 'Нет. Их пока не существует', 'Nē. Tādu vēl nav')], [x('The reference stand', 'Опорный стенд', 'Etalona stends'), x('No. Nothing was run on it', 'Нет. На нём ничего не запускалось', 'Nē. Tajā nekas nav palaists')], [x('A claim against anyone', 'Сравнение с кем-либо', 'Apgalvojums pret kādu'), x('No', 'Нет', 'Nē')]] }),
      ],
    };
  if (state === 'report' || state === 'control-switched') {
    const switched = state === 'control-switched';
    return {
      title: x('Benchmark report', 'Отчёт о замерах', 'Mērījumu pārskats'),
      lead: switched ? x('Against separate sending the distribution is different. Every series is shown.', 'Против раздельной отправки распределение другое. Показаны все серии.', 'Pret atsevišķu sūtīšanu sadalījums ir citāds. Parādītas visas sērijas.') : x('The layout of a published report, filled with demonstration data.', 'Макет опубликованного отчёта, заполненный демонстрационными данными.', 'Publicēta pārskata makets, aizpildīts ar demonstrācijas datiem.'),
      acts: switched ? [report, raw] : [go('control-switched', x('Switch the control', 'Сменить контроль', 'Mainīt kontroli'), 'quiet'), raw, { ...method, kind: 'plain' }],
      sections: [
        latency(switched ? { load: 'F1', mode: 'warm' } : { load: 'F1', mode: 'warm', control: 'equivalent' }),
        facts('pairs', { title: x('Pair distribution', 'Распределение пар', 'Pāru sadalījums'), lead: x('One pair gives the ratio of the control time to ours.', 'Одна пара даёт отношение времени контроля к нашему.', 'Viens pāris dod kontroles laika attiecību pret mūsējo.'), rows: [[x('Median ratio', 'Медиана отношений', 'Attiecību mediāna'), n(switched ? '2.4' : '1.3')], [x('Wins of 5× or more', 'Побед 5× и более', 'Uzvaras 5× un vairāk'), n(`0 / ${PAIRS}`)], [x('Wins of 10× or more', 'Побед 10× и более', 'Uzvaras 10× un vairāk'), n(`0 / ${PAIRS}`)], [x('Wrong decisions', 'Ошибочных решений', 'Kļūdaini lēmumi'), n(0)]] }),
        facts('accuracy', { title: x('Accuracy and calls', 'Точность и вызовы', 'Precizitāte un izsaukumi'), rows: [[x('Mismatches with the reference', 'Расхождений с эталоном', 'Nesakritības ar etalonu'), n(0)], [x('Lost confirmed effects', 'Потерянных подтверждённых эффектов', 'Zaudēti apstiprināti efekti'), n(0)], [x('SQL round trips per group', 'SQL-обращений на группу', 'SQL apmaiņas uz grupu'), n(6)], [x('Timeouts', 'Тайм-аутов', 'Noildzes'), n(0)]] }),
        build,
      ],
    };
  }
  if (state === 'target-not-met')
    return {
      title: x('Target not met', 'Цель не достигнута', 'Mērķis nav sasniegts'),
      lead: x('The 5× target is not met in this run. No superiority is claimed.', 'В этом прогоне цель 5× не достигнута. Превосходство не заявляется.', 'Šajā palaidumā 5× mērķis nav sasniegts. Pārākums netiek apgalvots.'),
      acts: [raw, { ...method, kind: 'plain' }],
      sections: [
        { id: 'verdicts', title: x('Separate verdicts', 'Отдельные вердикты', 'Atsevišķi spriedumi'), blocks: [{ kind: 'axes', items: [[x('Product complete', 'Полнота продукта', 'Produkta pilnība'), { text: x('Not judged here', 'Здесь не оценивается', 'Šeit netiek vērtēta'), tone: 'open' }], [x('Working targets', 'Рабочие цели', 'Darba mērķi'), { text: x('Met', 'Выполнены', 'Sasniegti'), tone: 'held', demo }], [x('5× speed-up', 'Ускорение 5×', '5× paātrinājums'), { text: x('Not met', 'Не достигнуто', 'Nav sasniegts'), tone: 'alert', demo }], [x('Verdict', 'Вердикт', 'Spriedums'), { text: x('The performance target is not met', 'Цель по производительности не достигнута', 'Veiktspējas mērķis nav sasniegts'), tone: 'alert', note: 'perf_target_not_met' }]] }, { kind: 'facts', rows: [[x('Rule', 'Правило', 'Noteikums'), x('At least 95 of 100 pairs, in each of three series', 'Не менее 95 из 100 пар в каждой из трёх серий', 'Vismaz 95 no 100 pāriem katrā no trim sērijām')]] }, label] },
        { id: 'wins', title: x('Win shares by profile', 'Доли побед по профилям', 'Uzvaru daļas pa profiliem'), blocks: [{ kind: 'table', caption: x('Pairs won against the strongest equivalent control', 'Пары, выигранные у сильнейшего эквивалентного контроля', 'Pāri, kas uzvarēti pret stiprāko ekvivalento kontroli'), head: [x('Profile', 'Профиль', 'Profils'), x('Pairs', 'Пары', 'Pāri'), '5×', '10×'], rows: ['F1', 'F3', 'M'].map((profile) => ({ cells: [profile, n(PAIRS), n(0), n(0)] })), num: [1, 2, 3] }, label] },
        facts('next', { title: x('What follows', 'Что дальше', 'Kas notiks tālāk'), rows: [[x('Hot paths', 'Горячие участки', 'Karstie ceļi'), x('Profiles are attached to the report', 'Профили приложены к отчёту', 'Profili pievienoti pārskatam')], [x('Rework', 'Доработка', 'Pārstrāde'), x('Then the same series are measured again', 'Затем те же серии измеряются снова', 'Pēc tam tās pašas sērijas mēra vēlreiz')], [x('This site', 'Этот сайт', 'Šī vietne'), x('Makes no speed claim', 'Не заявляет о скорости', 'Neizsaka apgalvojumus par ātrumu')]] }),
      ],
    };
  if (state === 'insufficient-data')
    return {
      title: x('Not enough data', 'Недостаточно данных', 'Nepietiek datu'),
      lead: x('Too few observations for a tail. The count is shown and no percentile is claimed.', 'Слишком мало наблюдений для хвоста. Показано их число, перцентиль не заявляется.', 'Pārāk maz novērojumu astei. Parādīts to skaits, procentile netiek apgalvota.'),
      acts: [raw, { ...method, kind: 'plain' }],
      more: [{ kind: 'notice', alert: true, title: x('Insufficient data', 'Недостаточно данных', 'Nepietiek datu'), text: x('A tail needs at least 10 000 observations of the profile.', 'Для хвоста нужно не менее 10 000 наблюдений профиля.', 'Astei vajag vismaz 10 000 profila novērojumu.') }],
      sections: [{ id: 'series', title: x('What was observed', 'Что наблюдалось', 'Kas novērots'), blocks: [{ kind: 'table', caption: x('Series with too few observations', 'Серии с недостаточным числом наблюдений', 'Sērijas ar pārāk maz novērojumiem'), head: [x('Series', 'Серия', 'Sērija'), x('Observations', 'Наблюдений', 'Novērojumi'), `p50, ${ms}`, 'p99'], rows: SERIES.filter((s) => s.mode === 'warm' && s.control === 'equivalent').map((s, i) => ({ cells: [`${s.profile}, ${s.side === 'ours' ? side.ours : controls[s.control]}`, n(37 + i), n(s.p50), { text: x('Not claimed', 'Не заявляется', 'Netiek apgalvots'), tone: 'open' }] })), num: [1, 2] }, label] }],
    };
  if (state === 'blocked')
    return {
      title: x('Comparison blocked', 'Сравнение заблокировано', 'Salīdzinājums bloķēts'),
      lead: x('No equivalent strong control exists for this profile, so no comparison is made.', 'Для этого профиля нет эквивалентного сильного контроля, поэтому сравнение не проводится.', 'Šim profilam nav ekvivalentas stipras kontroles, tāpēc salīdzinājums netiek veikts.'),
      acts: [method],
      sections: [
        { id: 'verdict', title: x('What is and is not said', 'Что утверждается и что нет', 'Kas tiek un kas netiek apgalvots'), blocks: [{ kind: 'axes', items: [[x('Comparison', 'Сравнение', 'Salīdzinājums'), { text: x('Blocked', 'Заблокировано', 'Bloķēts'), tone: 'over', note: 'blocked' }], [x('Our own latency', 'Наша задержка', 'Mūsu latentums'), { text: x('Can be measured', 'Можно измерить', 'Var izmērīt'), tone: 'open' }], [x('Speed-up claim', 'Заявление об ускорении', 'Paātrinājuma apgalvojums'), { text: x('None', 'Нет', 'Nav'), tone: 'over' }], [x('Workaround', 'Обходной путь', 'Apvedceļš'), { text: x('Not allowed', 'Не допускается', 'Nav atļauts'), tone: 'over' }]] }, { kind: 'facts', rows: [[x('Why', 'Почему', 'Kāpēc'), x('A slower stand-in would flatter the result', 'Более медленная замена приукрасила бы результат', 'Lēnāks aizstājējs izskaistinātu rezultātu')]] }, { kind: 'text', text: x('A skipped or failed run never unblocks it.', 'Пропуск или сбой прогона блокировку не снимает.', 'Izlaists vai neizdevies palaidums to neatbloķē.') }] },
        facts('needs', { title: x('What an equivalent control needs', 'Что нужно эквивалентному контролю', 'Kas vajadzīgs ekvivalentai kontrolei'), rows: [[x('Resources', 'Ресурсы', 'Resursi'), x('The same limits', 'Те же лимиты', 'Tie paši limiti')], [x('Work', 'Работа', 'Darbs'), x('Identical orders and consent form', 'Идентичные заказы и форма согласия', 'Identiski pasūtījumi un piekrišanas forma')], [x('Guarantees', 'Гарантии', 'Garantijas'), x('The same atomicity, signature and confirmation', 'Те же атомарность, подпись и подтверждение', 'Tā pati atomaritāte, paraksts un apstiprinājums')]] }),
      ],
    };
  if (state === 'raw')
    return {
      title: x('Raw data', 'Исходные данные', 'Izejas dati'),
      lead: x('Every series as CSV and JSON, with the commands that produce it.', 'Все серии в CSV и JSON с командами, которые их создают.', 'Visas sērijas CSV un JSON formātā ar komandām, kas tās rada.'),
      acts: [report, { ...method, kind: 'plain' }],
      sections: [
        { id: 'files', title: x('Files', 'Файлы', 'Faili'), blocks: [{ kind: 'table', caption: x('Downloads of the demonstration series', 'Загрузки демонстрационных серий', 'Demonstrācijas sēriju lejupielādes'), head: [x('File', 'Файл', 'Fails'), x('Format', 'Формат', 'Formāts'), x('Holds', 'Содержит', 'Satur')], rows: [[{ text: 'demo-series.csv', href: '/bench/demo-series.csv' }, 'CSV', x('One row for each series', 'По строке на серию', 'Viena rinda katrai sērijai')], [{ text: 'demo-series.json', href: '/bench/demo-series.json' }, 'JSON', x('The same, with the unit', 'То же, с единицей измерения', 'Tas pats, ar mērvienību')], [x('Failed attempts', 'Неудачные попытки', 'Neizdevušies mēģinājumi'), x('Both', 'Оба', 'Abi'), x('Kept, never dropped', 'Сохраняются, не отбрасываются', 'Tiek saglabāti, netiek atmesti')]].map((cells) => ({ cells })) }, label] },
        { id: 'rerun', title: x('Run it again', 'Повторить', 'Palaist vēlreiz'), blocks: [{ kind: 'code', label: x('Rerun commands', 'Команды повтора', 'Atkārtošanas komandas'), text: 'pactlatch bench run --profile F1 --series 3 --seed 7\npactlatch bench report --format csv' }, { kind: 'facts', rows: [[x('Order of variants', 'Порядок вариантов', 'Variantu secība'), x('Varied by the seed', 'Меняется по seed', 'Mainās pēc seed')], [x('Stand', 'Стенд', 'Stends'), x('Recorded with every run', 'Записывается с каждым прогоном', 'Tiek pierakstīts ar katru palaidumu')]] }, { kind: 'text', sim: true, text: x('Example commands. No release is published yet.', 'Примеры команд. Выпусков пока нет.', 'Komandu piemēri. Laidienu vēl nav.') }] },
      ],
    };
  return {
    title: x('Benchmarks', 'Замеры', 'Mērījumi'),
    lead: x('No results are published yet. This is how they will be measured.', 'Результатов пока нет. Вот как они будут измеряться.', 'Rezultātu vēl nav. Lūk, kā tie tiks mērīti.'),
    acts: [go('demo-labeled', x('See the layout on demo data', 'Посмотреть макет на демо-данных', 'Skatīt maketu ar demo datiem'), 'quiet'), raw],
    sections: [
      facts('timer', { title: x('What the timer covers', 'Что входит в таймер', 'Ko aptver taimeris'), rows: [[x('Starts', 'Начало', 'Sākums'), x('When the first group is queued', 'Постановка первой группы в очередь', 'Kad pirmā grupa ir ierindota')], [x('Ends', 'Конец', 'Beigas'), x('When the client checked the last confirmed result', 'Клиент проверил последний подтверждённый результат', 'Kad klients pārbaudījis pēdējo apstiprināto rezultātu')], [x('Includes', 'Включает', 'Ietver'), x('Retries, locks, refusals and the network', 'Повторы, блокировки, отказы и сеть', 'Atkārtojumus, bloķēšanu, atteikumus un tīklu')], [x('Apart', 'Отдельно', 'Atsevišķi'), x('Time spent waiting for a person', 'Время ожидания человека', 'Laiks, gaidot cilvēku')]] }),
      facts('controls', { title: x('What we compare against', 'С чем сравниваем', 'Ar ko salīdzinām'), rows: [[x('Plain mode', 'Простой режим', 'Vienkāršais režīms'), x('Correct, with no optimization', 'Корректный, без оптимизаций', 'Pareizs, bez optimizācijām')], [x('Separate sending', 'Раздельная отправка', 'Atsevišķa sūtīšana'), x('Each action sent in parallel', 'Каждое действие отправляется параллельно', 'Katra darbība sūtīta paralēli')], [x('Equivalent control', 'Эквивалентный контроль', 'Ekvivalenta kontrole'), x('Same limits, consent, signature and confirmation', 'Те же лимиты, согласие, подпись и подтверждение', 'Tie paši limiti, piekrišana, paraksts un apstiprinājums')], [x('None exists', 'Его нет', 'Tādas nav'), x('The comparison is marked blocked', 'Сравнение помечается заблокированным', 'Salīdzinājums tiek atzīmēts kā bloķēts')]] }),
      { id: 'targets', title: x('Targets, not results', 'Цели, а не результаты', 'Mērķi, nevis rezultāti'), blocks: [{ kind: 'table', caption: x('Thresholds a published report must meet', 'Пороги, которым должен соответствовать отчёт', 'Sliekšņi, kam jāatbilst publicētam pārskatam'), head: [x('Criterion', 'Критерий', 'Kritērijs'), x('Threshold', 'Порог', 'Slieksnis')], rows: [[x('Correctness', 'Корректность', 'Pareizība'), x('Zero mismatches with the reference', 'Ноль расхождений с эталоном', 'Nulle nesakritību ar etalonu')], [x('Small group', 'Малая группа', 'Maza grupa'), x('p95 up to 100 ms, p99 up to 250 ms, with confirmation', 'p95 до 100 мс, p99 до 250 мс, с подтверждением', 'p95 līdz 100 ms, p99 līdz 250 ms, ar apstiprinājumu')], [x('512 groups at once', '512 групп одновременно', '512 grupas vienlaikus'), x('p95 up to 3 s, no lost group', 'p95 до 3 с, без потерянных групп', 'p95 līdz 3 s, bez zaudētām grupām')], [x('A 5× claim', 'Заявление о 5×', '5× apgalvojums'), x('95 of 100 pairs, in each of three series', '95 из 100 пар в каждой из трёх серий', '95 no 100 pāriem katrā no trim sērijām')]].map((cells) => ({ cells })) }] },
      facts('stand', { title: x('The reference stand', 'Опорный стенд', 'Etalona stends'), rows: [[x('Each role', 'Каждая роль', 'Katra loma'), x('4 dedicated vCPU, 8 GiB, SSD', '4 выделенных vCPU, 8 ГиБ, SSD', '4 atvēlēti vCPU, 8 GiB, SSD')], [x('Network', 'Сеть', 'Tīkls'), x('One zone, up to 2 ms', 'Одна зона, до 2 мс', 'Viena zona, līdz 2 ms')], [x('Databases', 'Базы данных', 'Datubāzes'), 'PostgreSQL, MySQL, MariaDB'], [x('Series', 'Серии', 'Sērijas'), x('Three, of at least 100 pairs each', 'Три, не менее 100 пар в каждой', 'Trīs, vismaz 100 pāri katrā')]] }),
    ],
  };
};
