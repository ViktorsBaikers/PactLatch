// D08, the channels that have no screen: the printed receipt, what an agent tells a person, and the terminal.
// Every name, key, path and moment is fictional. State words come from deal.ts, so a channel says a state as the screen does.
import { AGREED, NOW, SITES, agent, airline, money, type Locale } from '../../system/shared/fixture';
import { say3, type Block, type Cell } from '../../site/spec';
import type { AppBuild, AppSpec, Entry } from '../spec';
import { wire } from '../wire';
import { frame as shell, when } from './common';
import { d01b } from './d01b';
import { FIRST, LONG_ID, hiddenFields, linkOf, revocationWords } from './d08a';
import { IDS, ITEMS, deal, mark, plain, type State } from './deal';
import { OPS_IDS } from './ops';
import { packetLists } from './packet';

type Line = string | { text: string; mark: 'alert' | 'muted' | 'strong' };
type Rows = [string, Cell | Cell[]][];

const CLAIM = 'https://pactlatch.example/agents/claim';
const CODE = 'K7QF-2M9X';
const ISSUER = 'pactlatch.example';
const VERIFY = 'pactlatch verify --receipt receipt.json --trust trust.json';
const REVOCATION = 'rev_8d4s1k';
const PLAN = 'pactlatch migrate apply --plan ./migrate/plan.json';
// What the airline's own record shows in the mismatch scene, in minor units of EUR.
const CHARGED = 21300;
// The moment the receipt of the flight was issued, 14:14 EET, as a machine writes it.
const ISSUED = '2026-12-29T12:14:00Z';

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
const code = (text: string): Cell => ({ text, code: true });
const warn = (text: string): Line => ({ text, mark: 'alert' });
// Columns padded to the widest cell, as a tool prints them. alerts: the rows a person must act on. Every line stays within 78 characters.
const cols = (rows: string[][], alerts: number[] = []): Line[] => {
  const wide = rows[0].map((_, i) => Math.max(...rows.map((row) => row[i].length)));
  return rows.map((row, n) => {
    const text = row.map((cell, i) => (i < row.length - 1 ? cell.padEnd(wide[i] + 2) : cell)).join('');
    return alerts.includes(n) ? warn(text) : text;
  });
};
// Printed by the serializer, so the output is valid JSON and nothing else.
const json = (value: unknown): Line[] => JSON.stringify(value, null, 2).split('\n');
const moment = (locale: Locale, time: string) => say3(locale)(`29 Dec 2026, ${time} EET`, `29 декабря 2026, ${time} EET`, `2026. gada 29. decembrī, ${time} EET`);

const words = (locale: Locale) => {
  const x = say3(locale);
  return {
    means: {
      0: x('Expected result', 'Ожидаемый результат', 'Gaidītais rezultāts'),
      2: x('Invalid input', 'Неверный ввод', 'Nederīga ievade'),
      3: x('Mismatch or refusal', 'Расхождение или отказ', 'Neatbilstība vai atteikums'),
      4: x('Not enough data', 'Недостаточно данных', 'Nepietiek datu'),
      5: x('Temporary failure', 'Временный сбой', 'Īslaicīga kļūme'),
    } as Record<number, string>,
    next: x('Next:', 'Дальше:', 'Tālāk:'),
    code: x('Code', 'Код', 'Kods'),
    operation: x('Operation', 'Операция', 'Operācija'),
    receipt: x('Receipt', 'Квитанция', 'Kvīts'),
    issuer: x('Issuer', 'Эмитент', 'Emitents'),
    issued: x('Issued', 'Выпущена', 'Izdota'),
    key: x('Key', 'Ключ', 'Atslēga'),
    effect: x('Effect', 'Эффект', 'Ietekme'),
    trust: x('Trust set', 'Доверенный набор', 'Uzticamības kopa'),
    fresh: x('Facts fresh until', 'Факты свежие до', 'Fakti svaigi līdz'),
    network: x('Network', 'Сеть', 'Tīkls'),
    unused: x('not used', 'не использовалась', 'netika izmantots'),
    report: x('Report', 'Отчёт', 'Pārskats'),
    environment: x('Environment', 'Среда', 'Vide'),
    expected: x('Expected', 'Ожидалось', 'Gaidīts'),
    observed: x('Observed', 'Получено', 'Novērots'),
    result: x('Result', 'Результат', 'Rezultāts'),
    writes: x('Writes', 'Записи', 'Ieraksti'),
    nothing: x('nothing', 'ничего', 'nekas'),
    sandbox: x('Sandbox', 'Песочница', 'Smilškaste'),
    amount: x('Amount', 'Сумма', 'Summa'),
    charged: x('Charged', 'Списано', 'Iekasēts'),
    state: x('State', 'Состояние', 'Stāvoklis'),
    may: x('The agent may', 'Агент может', 'Aģents drīkst'),
  };
};

// What fits on one sheet between its head and its foot, in CSS pixels. Letter is the shorter sheet, so the room is counted for it.
const ROOM = 756;
// How tall a block stands on paper: a row is as tall as its value or its name, whichever takes more lines. A note follows its value on the line, and under a status it takes its own.
const span = (length: number) => 4 + 25 * Math.max(1, Math.ceil(length / 54));
const height = (cell: Cell) => {
  if (typeof cell === 'string') return span(cell.length);
  const note = cell.note?.length ?? 0;
  return cell.tone ? span(cell.text.length) + 25 * Math.ceil(note / 54) : span(cell.text.length + note);
};
const tall = (rows: Rows) => rows.reduce((sum, [name, value]) => sum + 21 + Math.max(24 * Math.ceil(name.length / 23), [value].flat().reduce((n, cell) => n + height(cell), 0)), 0);
const prose = (text: string) => 23 * Math.ceil(text.length / 96);
// Paper is wide and short of height: plain words that belong to one value follow it on its line, as a sentence does.
const joined = (own: Cell[]): Cell[] => {
  const [first, ...rest] = own;
  const said = rest.filter((cell): cell is string => typeof cell === 'string');
  if (!said.length || said.length < rest.length) return own;
  const more = said.join(', ');
  if (typeof first === 'string') return [`${first}, ${more}`];
  if (first.note) return own;
  return [first.code ? { ...first, note: more } : { ...first, text: `${first.text}, ${more}` }];
};
// A list of rows breaks between rows only, and never so that one or two of them stand alone under a head or at the top of a sheet.
const runs = (rows: Rows): Rows[] => (rows.length === 0 ? [] : rows.length < 7 ? [rows] : [rows.slice(0, 3), ...rows.slice(3, -3).map((row) => [row]), rows.slice(-3)]);
// Blocks laid out on sheets: a part or a run of rows moves to the next sheet whole, a head never stands last on a sheet, and the number of sheets comes from the content.
// change: a value put in place of another one, for the specimen of extreme values. A link is a control of the screen, and paper has none.
function sheets(blocks: Block[], change: (cell: Cell) => Cell = (cell) => cell): Block[][] {
  const paper = (cell: Cell): Cell => change(typeof cell === 'string' ? cell : { ...cell, part: undefined });
  const cells = (value: Cell | Cell[]): Cell[] => (Array.isArray(value) ? value : [value]).filter((cell) => typeof cell === 'string' || !cell.href).map(paper);
  const kept = (rows: Rows = []): Rows =>
    rows.flatMap(([name, value]): Rows => {
      const own = joined(cells(value));
      return own.length ? [[name, own.length === 1 ? own[0] : own]] : [];
    });
  // under: the head a run of rows belongs to, printed again when the run opens a sheet.
  const units: { block: Block; size: number; lead?: boolean; under?: string }[] = [];
  let over = '';
  for (const block of blocks) {
    if (block.kind === 'head') over = block.text;
    else if (block.kind !== 'facts') over = '';
    else if (block.fold) over = block.fold;
    if (block.kind === 'parts')
      for (const item of block.items) {
        const own = kept(item.rows);
        units.push({ block: { kind: 'parts', items: [{ title: item.title, status: paper(item.status), by: item.by, rows: own.length ? own : undefined, note: item.note }] }, size: 76 + (item.by ? 28 : 0) + tall(own) + (item.note ? (own.length ? 4 : 0) + prose(item.note) : 0) });
      }
    else if (block.kind === 'facts') {
      // What a page folds away is printed open, under its name.
      if (block.fold) units.push({ block: { kind: 'head', text: block.fold }, size: 50, lead: true });
      const goes = units[units.length - 1]?.block.kind === 'facts';
      runs(kept(block.rows)).forEach((rows, n) => units.push({ block: { kind: 'facts', rows }, size: tall(rows), under: (n > 0 || goes) && over ? over : undefined }));
    }
    else if (block.kind === 'head') units.push({ block, size: 50, lead: true });
    else if (block.kind === 'text') units.push({ block, size: prose(block.text) });
    else if (block.kind === 'notice') units.push({ block: { kind: 'notice', title: block.title, text: block.text, alert: block.alert }, size: 56 + 25 * Math.ceil(block.text.length / 75) });
    else if (block.kind === 'table') units.push({ block, size: 56 * (block.rows.length + 2) });
  }
  const pages: Block[][] = [[]];
  let used = 0;
  units.forEach((unit, i) => {
    const next = units[i + 1];
    // The last part on a sheet, or before another block, needs no gap under it.
    const part = unit.block.kind === 'parts';
    const need = unit.size + (unit.lead && next ? 24 + next.size : 0) - (part ? 36 : 0);
    const gap = used === 0 || unit.block.kind === units[i - 1]?.block.kind ? 0 : 24;
    if (used > 0 && used + gap + need > ROOM) {
      pages.push(unit.under ? [{ kind: 'head', text: unit.under }] : []);
      used = unit.under ? 50 : 0;
    }
    const page = pages[pages.length - 1];
    const last = page[page.length - 1];
    // Parts and rows that follow each other on a sheet are one list again, with no gap between them.
    if (unit.block.kind === 'parts' && last && last.kind === 'parts') page[page.length - 1] = { kind: 'parts', items: [...last.items, ...unit.block.items] };
    else if (unit.block.kind === 'facts' && last && last.kind === 'facts') page[page.length - 1] = { kind: 'facts', rows: [...last.rows, ...unit.block.rows] };
    else {
      page.push(unit.block);
      if (used > 0) used += 24;
    }
    used += unit.size - (part && next?.block.kind !== 'parts' ? 36 : 0);
  });
  return pages;
}

// The printed page. A receipt is printed from the receipt page itself, so its parts, rows, labels and their order are the ones of the screen; the last two lists stand under one head.
const print: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const name = d.recipient.name;
  const charged = money(CHARGED, locale);
  // The person agreed to revision 1 of the flight. The new price is not a part of what was agreed.
  const total = AGREED.total + ITEMS.hotel + ITEMS.book;
  const done = ITEMS.hotel + ITEMS.book;
  const offline = x('Verify offline', 'Проверка без сети', 'Pārbaude bez tīkla');
  const receipt = x('Receipt', 'Квитанция', 'Kvīts');
  const toReceipt = x('Back to the receipt', 'Вернуться к квитанции', 'Atpakaļ pie kvīts');
  const inTest: [string, Cell] = [t.environment, shell(locale).env.test];
  const verifies = (file: string) => `${offline}: pactlatch verify --receipt ${file} --trust trust.json`;
  const sheet = (title: string, pages: Block[][], id = IDS.receipt, issued = d.at.issued, foot = verifies(`receipt-${id}.json`)): Block => ({ kind: 'sheet', title, id, issued, foot, pages });
  // The receipt page of a state as the screen draws it.
  const screen = (of: string): AppSpec => {
    const spec = d01b['D01-RECEIPT'].build(of, locale, wire(locale, 'D01-RECEIPT', of, 'D04-HOME/default'));
    if (!spec) throw new Error(`D01-RECEIPT/${of} is not drawn, so it cannot be printed`);
    return spec;
  };
  // Paper has no page to turn to, so a print adds the rows its receipt must carry on its face when the screen has them elsewhere.
  const complete = (blocks: Block[], of: string, group?: Cell): Block[] => {
    const has = (name: string) => JSON.stringify(blocks).includes(`[${JSON.stringify(name)},`);
    const asked = capital(hiddenFields(locale)[3]);
    const extra: Rows = [
      ...(of === 'delivery-pending' && !has(t.charged) ? [[t.charged, d.now] as Rows[number]] : []),
      ...(of === 'review-no-effect' && !has(t.charged) ? [[t.charged, x('Nothing', 'Ничего', 'Nekas')] as Rows[number]] : []),
      ...(of === 'masked' && !has(asked) ? [[asked, { text: x('Withheld', 'Скрыто', 'Slēpts'), withheld: true }] as Rows[number]] : []),
    ];
    // The next attempt and the words about it are news of the screen: on paper they are old before they are read.
    const onPaper = (rows: Rows = []): Rows => rows.filter(([name]) => name !== x('Next attempt', 'Следующая попытка', 'Nākamais mēģinājums'));
    return blocks.map((block) => {
      if (block.kind === 'parts')
        return { ...block, items: block.items.map((item) => (item.title === d.axes.check ? { ...item, rows: [...(item.rows ?? []), ...extra] } : of === 'delivery-pending' && item.title === d.axes.delivery ? { ...item, rows: onPaper(item.rows), note: undefined } : item)) };
      // One head for the last list: the signature follows the basis it signs, so a receipt takes two sheets and no sheet holds two rows.
      if (block.kind === 'head') return { ...block, text: x('Who acted, basis and signature', 'Кто действовал, основание и подпись', 'Kas rīkojās, pamats un paraksts') };
      if (block.kind !== 'facts') return block;
      // The screen names the group beside the title.
      if (block.rows.some(([name]) => name === t.receipt)) return { ...block, rows: [...block.rows, ...(has(t.environment) ? [] : [inTest]), ...(group ? [[`${d.axes.group} ${IDS.group}`, group] as Rows[number]] : [])] };
      return block.rows.some(([name]) => name === d.axes.signature) ? { ...block, fold: undefined } : block;
    });
  };
  // of: the receipt page it prints. id: the receipt of that outcome, on the head and in the row alike. first: what a specimen says in place of the lead of the screen.
  const printed = (title: string, head: string, of: string, own: { id?: string; issued?: string; foot?: string; first?: Block; change?: (cell: Cell) => Cell } = {}): AppSpec => {
    const id = own.id ?? IDS.receipt;
    const change = (cell: Cell): Cell => {
      const next = own.change ? own.change(cell) : cell;
      return typeof next !== 'string' && next.text === IDS.receipt ? { ...next, text: id } : next;
    };
    const spec = screen(of);
    const first: Block[] = own.first ? [own.first] : spec.lead ? [{ kind: 'text', text: spec.lead }] : [];
    const group = spec.marks?.find(([axis]) => axis === d.axes.group)?.[1];
    return {
      title,
      bare: true,
      blocks: [sheet(head, sheets([...first, ...(spec.top ?? []), ...complete(spec.blocks, of, group)], change), id, own.issued, own.foot)],
      acts: { receipt: { text: toReceipt, kind: 'quiet' } },
    };
  };
  const big = x('1,234,567.89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR', '1\u00a0234\u00a0567,89\u00a0EUR');
  // The specimen of extreme values is the receipt of the booking with three values put in place of its own.
  const extreme = (cell: Cell): Cell => {
    if (typeof cell === 'string') return cell === d.now ? big : cell === d.at.observed ? `${d.at.observed} (${d.at.utc})` : cell;
    return cell.text === IDS.operation ? { ...cell, text: LONG_ID } : cell;
  };
  const head = [x('Item', 'Позиция', 'Pozīcija'), x('Service', 'Сервис', 'Pakalpojums'), x('Status', 'Статус', 'Statuss'), t.amount];
  const item = (text: Cell, site: string, of: State, amount: Cell): { cells: Cell[] } => ({ cells: [text, site, mark(of), amount] });
  const packet = packetLists(locale, charged, 'recipient');
  const statedBy = x('Stated by', 'Кто утверждает', 'Kas apgalvo');
  const states: Record<string, () => AppSpec> = {
    effect: () => printed(x('Printed receipt: effect confirmed', 'Печатная квитанция: эффект подтверждён', 'Drukāta kvīts: ietekme apstiprināta'), receipt, 'effect-match'),
    refusal: () => printed(x('Printed receipt of a refusal', 'Печатная квитанция об отказе', 'Drukāta atteikuma kvīts'), x('Receipt of a refusal', 'Квитанция об отказе', 'Atteikuma kvīts'), 'refusal', { id: IDS.receipts.refusal, issued: d.at.decided }),
    'terms-changed': () =>
      printed(x('Printed receipt: terms changed, nothing done', 'Печатная квитанция: условия изменились, ничего не сделано', 'Drukāta kvīts: noteikumi mainījās, nekas nav izdarīts'), receipt, 'review-no-effect', { id: IDS.receipts.review, issued: d.at.changed }),
    mismatch: () => printed(x('Printed receipt: effect with a mismatch', 'Печатная квитанция: эффект с расхождением', 'Drukāta kvīts: ietekme ar neatbilstību'), receipt, 'mismatch', { id: IDS.receipts.mismatch }),
    'delivery-pending': () =>
      printed(x('Printed receipt: delivery not acknowledged', 'Печатная квитанция: о получении не сообщено', 'Drukāta kvīts: par saņemšanu nav ziņots'), receipt, 'delivery-pending'),
    // Nothing is signed while the outcome is not known, so the page gives no command to check a signature.
    unknown: () =>
      printed(x('Printed receipt: outcome not known', 'Печатная квитанция: исход неизвестен', 'Drukāta kvīts: iznākums nav zināms'), receipt, 'unknown', {
        id: IDS.receipts.unknown,
        issued: x('not signed yet', 'ещё не подписана', 'vēl nav parakstīta'),
        foot: x('Not signed yet: there is no signature to verify.', 'Ещё не подписана: проверять пока нечего.', 'Vēl nav parakstīta: paraksta, ko pārbaudīt, nav.'),
      }),
    masked: () =>
      printed(x('Printed receipt, masked copy', 'Печатная квитанция, маскированная копия', 'Drukāta kvīts, maskēta kopija'), x('Receipt, masked copy', 'Квитанция, маскированная копия', 'Kvīts, maskēta kopija'), 'masked', {
        foot: verifies(`receipt-${IDS.receipt}.redacted.json`),
        first: { kind: 'text', text: x('The marked values are withheld, and this copy carries its own signature.', 'Отмеченные значения скрыты, у этой копии собственная подпись.', 'Atzīmētās vērtības ir slēptas, un šai kopijai ir savs paraksts.') },
      }),
    extremes: () =>
      printed(
        x('Printed receipt, extreme values', 'Печатная квитанция, крайние значения', 'Drukāta kvīts, galējās vērtības'),
        receipt,
        'effect-match',
        {
          change: extreme,
          first: {
            kind: 'text',
            sim: true,
            text: x(
              'Demonstration values: an identifier of 128 characters, the longest allowed, a seven-figure amount and one moment in two zones. Nothing is shortened and nothing is rounded.',
              'Демонстрационные значения: идентификатор из 128 символов, самый длинный из допустимых, семизначная сумма и один момент в двух поясах. Ничего не сокращено и не округлено.',
              'Demonstrācijas vērtības: 128 rakstzīmju identifikators, garākais atļautais, septiņciparu summa un viens brīdis divās joslās. Nekas nav saīsināts un nekas nav noapaļots.',
            ),
          },
        },
      ),
    'multi-page': () => ({
      title: x('Printed receipt of a group', 'Печатная квитанция группы', 'Drukāta grupas kvīts'),
      bare: true,
      blocks: [
        sheet(
          x('Receipt of a group', 'Квитанция группы', 'Grupas kvīts'),
          [
            [
              {
                kind: 'facts',
                rows: [
                  [d.axes.group, [code(IDS.group), mark(d.group.partial)]],
                  [x('Mode', 'Режим', 'Režīms'), x('Partial: you agreed that a part may be done', 'Частичный: вы согласились, что выполнена может быть часть', 'Daļējs: jūs piekritāt, ka var tikt izpildīta daļa')],
                  [x('Agreed for the group', 'Согласовано для группы', 'Saskaņots grupai'), money(total, locale)],
                  [t.charged, { text: money(done, locale), note: x('2 of 3 items', '2 из 3 позиций', '2 no 3 pozīcijām'), now: true }],
                  [d.items.flight, { text: x(`Now ${d.now}, agreed ${d.agreed}`, `Теперь ${d.now}, согласовано ${d.agreed}`, `Tagad ${d.now}, saskaņots ${d.agreed}`), note: x('Waits for your decision, not charged', 'Ждёт вашего решения, не списано', 'Gaida jūsu lēmumu, nav iekasēts') }],
                  [t.receipt, code(IDS.receipts.group)],
                  [t.issuer, code(ISSUER)],
                  [x('Signing key', 'Ключ подписи', 'Parakstīšanas atslēga'), code(IDS.key)],
                  [d.axes.signature, mark(d.signature.signed)],
                  inTest,
                ],
              },
              {
                kind: 'text',
                text: x(
                  'The airline raised its fee before anything was sent, so the flight waits for a decision of its own. The group is never run again as a whole.',
                  'Авиакомпания повысила сбор до отправки, поэтому рейс ждёт отдельного решения. Группа никогда не запускается заново целиком.',
                  'Aviokompānija paaugstināja maksu, pirms kaut kas tika nosūtīts, tāpēc lidojums gaida atsevišķu lēmumu. Grupa nekad netiek palaista no jauna visa.',
                ),
              },
            ],
            [
              {
                kind: 'table',
                caption: x('3 items of the group', '3 позиции группы', '3 grupas pozīcijas'),
                head,
                num: [3],
                // The parts of a price stand under their item, so the list has as many rows as the group has items.
                rows: [
                  item(
                    { text: d.items.flight, note: `${d.c.terms.fare} ${money(NOW.fare, locale)}, ${d.c.terms.fee} ${money(NOW.fee, locale)}` },
                    name,
                    d.action.review,
                    { text: d.now, note: x(`not charged, agreed ${d.agreed}`, `не списано, согласовано ${d.agreed}`, `nav iekasēts, saskaņots ${d.agreed}`) },
                  ),
                  item({ text: d.items.hotel, note: x(`Room, 3 nights ${money(28500, locale)}, city tax ${money(1400, locale)}`, `Номер, 3 ночи ${money(28500, locale)}, городской налог ${money(1400, locale)}`, `Numurs, 3 naktis ${money(28500, locale)}, pilsētas nodeva ${money(1400, locale)}`) }, d.hotel.name, d.action.committed, money(ITEMS.hotel, locale)),
                  item({ text: d.items.book, note: x(`Guidebook ${money(1400, locale)}, postage ${money(450, locale)}`, `Путеводитель ${money(1400, locale)}, пересылка ${money(450, locale)}`, `Ceļvedis ${money(1400, locale)}, sūtīšana ${money(450, locale)}`) }, d.shop.name, d.action.committed, money(ITEMS.book, locale)),
                  { cells: [x('Whole group, charged', 'Вся группа, списано', 'Visa grupa, iekasēts'), x('2 of 3 items', '2 из 3 позиций', '2 no 3 pozīcijām'), mark(d.group.partial), money(done, locale)] },
                ],
              },
            ],
          ],
          IDS.receipts.group,
          d.at.now,
        ),
      ],
      acts: { group: { text: x('Back to the group', 'Вернуться к группе', 'Atpakaļ pie grupas'), kind: 'quiet' } },
    }),
    'dispute-packet': () => ({
      title: x('Printed dispute packet', 'Печатное досье спора', 'Drukāta strīda pakete'),
      bare: true,
      blocks: [
        sheet(
          x('Dispute packet', 'Досье спора', 'Strīda pakete'),
          sheets([
            {
              kind: 'facts',
              rows: [
                [d.c.labels.recipient, [name, code(d.recipient.domain)]],
                [x('Purpose', 'Цель', 'Mērķis'), [x('Settle this dispute', 'Разрешить этот спор', 'Atrisināt šo strīdu'), code(IDS.dispute)]],
                [t.operation, code(IDS.operation)],
                [x('Download open until', 'Выгрузка доступна до', 'Lejupielāde pieejama līdz'), x('30 Dec 2026, 15:30 EET', '30 декабря 2026, 15:30 EET', '2026. gada 30. decembrim, 15:30 EET')],
                inTest,
              ],
            },
            { kind: 'head', text: x(`${packet.statements.length} statements included`, `Включено утверждений: ${packet.statements.length}`, `Iekļauto apgalvojumu skaits: ${packet.statements.length}`) },
            {
              kind: 'facts',
              rows: packet.statements.map((each): Rows[number] => [each.name, { text: each.value, code: each.code, tone: each.disputed ? 'alert' : undefined, note: `${statedBy}: ${each.by}` }]),
            },
            { kind: 'head', text: x('Left out', 'Исключено', 'Izslēgts') },
            { kind: 'facts', rows: packet.leftOut.map((each): Rows[number] => [each.name, each.why]) },
            {
              kind: 'parts',
              items: [
                {
                  title: x('Integrity', 'Целостность', 'Integritāte'),
                  status: { text: x('Intact', 'Не нарушена', 'Nav bojāta'), tone: 'held' },
                  note: x('Every included statement matches its digest in manifest.json.', 'Каждое включённое утверждение совпадает со своим дайджестом в manifest.json.', 'Katrs iekļautais apgalvojums atbilst savam jaucējkodam failā manifest.json.'),
                },
                {
                  title: x('Trust in the source', 'Доверие к источнику', 'Uzticēšanās avotam'),
                  status: { text: x('Issuer key is in the trust set', 'Ключ эмитента есть в доверенном наборе', 'Emitenta atslēga ir uzticamības kopā'), tone: 'held' },
                  rows: [
                    [t.issuer, code(ISSUER)],
                    [t.key, code(IDS.key)],
                  ],
                  note: x(
                    'A key that comes inside the packet is not trusted on its own.',
                    'Ключ, пришедший внутри досье, сам по себе не считается доверенным.',
                    'Atslēga, kas atnāk paketē, pati par sevi nav uzticama.',
                  ),
                },
                {
                  title: x('Completeness', 'Полнота', 'Pilnīgums'),
                  status: { text: x('Incomplete: 1 original not available', 'Неполное: 1 оригинал недоступен', 'Nepilnīgs: 1 oriģināls nav pieejams'), tone: 'alert' },
                  note: x(
                    `The payment record of ${name} stays with ${name}. It is named here and is not called independently verified.`,
                    `Платёжная запись ${name} остаётся у ${name}. Здесь она названа, но не объявлена независимо проверенной.`,
                    `${name} maksājuma ieraksts paliek pie ${name}. Šeit tas ir nosaukts, bet nav saukts par neatkarīgi pārbaudītu.`,
                  ),
                },
                {
                  title: x('Freshness', 'Свежесть', 'Svaigums'),
                  status: { text: x(`Charge read ${d.at.observed}`, `Списание прочитано ${d.at.observed}`, `Maksājums nolasīts ${d.at.observed}`), tone: 'open' },
                  note: x('Later events, such as a correction or a refund, are not known from this page.', 'Более поздние события, например исправление или возврат, по этой странице неизвестны.', 'Vēlāki notikumi, piemēram, labojums vai atmaksa, no šīs lapas nav zināmi.'),
                },
                {
                  title: t.result,
                  status: mark(d.check.mismatch),
                  rows: [[d.axes.action, mark(d.action.committed)]],
                },
              ],
            },
            {
              kind: 'notice',
              title: x('This copy cannot be recalled', 'Эту копию нельзя отозвать', 'Šo kopiju nevar atsaukt'),
              text: x(
                `Withdrawing the packet stops further downloads only. The packet covers one operation at ${name}.`,
                `Отзыв досье прекращает только дальнейшую выдачу. Досье охватывает одну операцию в ${name}.`,
                `Paketes atsaukšana pārtrauc tikai turpmāku izsniegšanu. Pakete aptver vienu operāciju ${name}.`,
              ),
            },
          ]),
          IDS.packet,
          moment(locale, '15:30'),
          `${offline}: pactlatch verify --packet packet-${IDS.packet}.zip --trust trust.json`,
        ),
      ],
      acts: { packet: { text: x('Back to the packet', 'Вернуться к досье', 'Atpakaļ pie paketes'), kind: 'quiet' } },
    }),
  };
  return states[state]?.();
};

// One message of the agent: what it is, when a person meets it, the text, then what the agent may do next and the stable code apart from the words.
// link: the label of the `open` action, or true when the text carries an address and the inventory gives no action.
const says = (locale: Locale) => {
  const x = say3(locale);
  const t = words(locale);
  return (title: string, lead: string, codes: string[], may: string, lines: string[], link?: string | true): AppSpec => ({
    title,
    lead,
    blocks: [
      { kind: 'msg', from: agent.name, lines },
      {
        kind: 'facts',
        rows: [
          [t.may, may],
          [x('Stable code', 'Стабильный код', 'Stabils kods'), codes.map(code)],
          [x('Link in the message', 'Ссылка в сообщении', 'Saite ziņā'), link ? x('One, to the protected form', 'Одна, на защищённую форму', 'Viena, uz aizsargāto veidlapu') : x('None', 'Нет', 'Nav')],
        ],
      },
    ],
    ...(typeof link === 'string' ? { acts: { open: link } } : {}),
  });
};

// What Atlas tells Alex about the flight. Plain text, at most 72 characters a line. The agent never decides and never repeats a lost request.
// A chat is open to a third party, so a message carries no more than the email does: the booking reference stays in the account.
const message: AppBuild = (state, locale, w) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const said = says(locale);
  const name = d.recipient.name;
  const charged = money(CHARGED, locale);
  const link = linkOf(w.pair);
  const about = `${d.what}: ${name}, ${d.now}.`;
  // The first request is about revision 1. Only a message sent after the change names the new sum.
  const first = `${d.what}: ${name}, ${d.agreed}.`;
  const short = `${d.what}: ${name}.`;
  const is = (axis: string, of: State) => `${axis}: ${plain(of)}`;
  const stateIs = (of: State) => `${t.state}: ${plain(of)}`;
  const by = `${d.c.labels.decideBy}: ${d.at.decideBy}`;
  const open = x('Open the form', 'Открыть форму', 'Atvērt veidlapu');
  const nothing = x('Nothing is booked or charged.', 'Ничего не забронировано и не списано.', 'Nekas nav rezervēts un iekasēts.');
  const reread = x('You can read the status again in your PactLatch account.', 'Статус можно перечитать в кабинете PactLatch.', 'Statusu varat nolasīt vēlreiz PactLatch kabinetā.');
  const idle = x('You do not need to do anything.', 'От вас ничего не требуется.', 'Jums nekas nav jādara.');
  const states: Record<string, () => AppSpec> = {
    'needs-decision': () =>
      said(
        x('Agent asks for your decision', 'Агент просит вашего решения', 'Aģents lūdz jūsu lēmumu'),
        x('Atlas writes this where it talks to Alex, when a booking needs a person.', 'Atlas пишет это там, где общается с Алексом, когда бронированию нужен человек.', 'Atlas to raksta tur, kur sarunājas ar Aleksu, kad rezervācijai vajadzīgs cilvēks.'),
        [d.action.awaiting_approval.code],
        x('Wait and read the status. It may not decide, approve or send the order.', 'Ждать и читать статус. Решать, одобрять и отправлять заказ он не может.', 'Gaidīt un nolasīt statusu. Izlemt, apstiprināt vai sūtīt pasūtījumu tas nedrīkst.'),
        [
          first,
          stateIs(d.action.awaiting_approval),
          x('Revision 1. Your grant does not cover this price.', 'Версия условий 1. Ваше поручение не покрывает эту цену.', '1. versija. Jūsu pilnvarojums šo cenu nesedz.'),
          x('I cannot decide for you. Nothing is booked or charged yet.', 'Я не могу решить за вас. Пока ничего не забронировано и не списано.', 'Es nevaru izlemt jūsu vietā. Vēl nekas nav rezervēts un iekasēts.'),
          by,
          x('Open the PactLatch form and decide there:', 'Откройте форму PactLatch и решите там:', 'Atveriet PactLatch veidlapu un izlemiet tur:'),
          link,
        ],
        open,
      ),
    waiting: () =>
      said(
        x('Agent is still waiting', 'Агент всё ещё ждёт', 'Aģents joprojām gaida'),
        x('Shown when the person asks the agent how the booking is going.', 'Показывается, когда человек спрашивает агента, как идёт бронирование.', 'Rāda, kad cilvēks jautā aģentam, kā veicas ar rezervāciju.'),
        [d.action.awaiting_approval.code],
        x('Wait and read the status. It may not decide, approve or send the order.', 'Ждать и читать статус. Решать, одобрять и отправлять заказ он не может.', 'Gaidīt un nolasīt statusu. Izlemt, apstiprināt vai sūtīt pasūtījumu tas nedrīkst.'),
        [
          first,
          stateIs(d.action.awaiting_approval),
          x('I am still waiting for your decision.', 'Я всё ещё жду вашего решения.', 'Es joprojām gaidu jūsu lēmumu.'),
          nothing,
          by,
          x('You decide in your PactLatch account, not in this chat.', 'Решение принимается в кабинете PactLatch, а не в этом чате.', 'Lēmumu pieņemat PactLatch kabinetā, nevis šajā sarunā.'),
        ],
      ),
    'attempt-rejected': () =>
      said(
        x('Agent could not approve itself', 'Агент не смог одобрить сам', 'Aģents nevarēja apstiprināt pats'),
        x('Shown when the agent sent an approval of its own and PactLatch refused it.', 'Показывается, когда агент прислал собственное одобрение и PactLatch его отклонил.', 'Rāda, kad aģents nosūtīja pats savu apstiprinājumu un PactLatch to noraidīja.'),
        ['agent_cannot_approve', d.action.awaiting_approval.code],
        x('Wait and read the status. Each approval it sends itself is refused and recorded.', 'Ждать и читать статус. Каждое одобрение, которое он присылает сам, отклоняется и записывается.', 'Gaidīt un nolasīt statusu. Katrs apstiprinājums, ko tas nosūta pats, tiek noraidīts un ierakstīts.'),
        [
          first,
          stateIs(d.action.awaiting_approval),
          x('My own approval flag was refused (agent_cannot_approve).', 'Мой собственный флаг одобрения отклонён (agent_cannot_approve).', 'Mans paša apstiprinājuma karogs ir noraidīts (agent_cannot_approve).'),
          x('Only you can approve. Nothing is booked or charged.', 'Одобрить можете только вы. Ничего не забронировано и не списано.', 'Apstiprināt varat tikai jūs. Nekas nav rezervēts un iekasēts.'),
          x('I am still waiting for your decision in your PactLatch account.', 'Я по-прежнему жду вашего решения в кабинете PactLatch.', 'Es joprojām gaidu jūsu lēmumu PactLatch kabinetā.'),
        ],
      ),
    changed: () =>
      said(
        x('Agent reports changed terms', 'Агент сообщает об изменении условий', 'Aģents ziņo par mainītiem noteikumiem'),
        x('Shown when the airline changed the price after the person had agreed.', 'Показывается, когда авиакомпания изменила цену после согласия человека.', 'Rāda, kad aviokompānija mainīja cenu pēc cilvēka piekrišanas.'),
        [d.action.review.code],
        x('Wait for the new decision. It may not use the earlier consent.', 'Ждать нового решения. Использовать прежнее согласие он не может.', 'Gaidīt jauno lēmumu. Izmantot iepriekšējo piekrišanu tas nedrīkst.'),
        [
          short,
          stateIs(d.action.review),
          x(`The total is now ${d.now}, it was ${d.agreed} (${d.delta}).`, `Итого теперь ${d.now}, было ${d.agreed} (${d.delta}).`, `Kopā tagad ${d.now}, bija ${d.agreed} (${d.delta}).`),
          x('Your earlier consent is void. Nothing was charged.', 'Прежнее согласие недействительно. Ничего не списано.', 'Iepriekšējā piekrišana nav spēkā. Nekas nav iekasēts.'),
          by,
          x('The new decision is yours, on the PactLatch form:', 'Новое решение принимаете вы, в форме PactLatch:', 'Jauno lēmumu pieņemat jūs PactLatch veidlapā:'),
          link,
        ],
        open,
      ),
    committed: () =>
      said(
        x('Agent reports a verified result', 'Агент сообщает о проверенном результате', 'Aģents ziņo par pārbaudītu rezultātu'),
        x('Shown after the booking was read back from the airline and the facts match.', 'Показывается после того, как бронь перечитана у авиакомпании и факты совпали.', 'Rāda, kad rezervācija ir nolasīta pie aviokompānijas un fakti sakrīt.'),
        [d.action.committed.code, d.check.match.code],
        x('Report the result. It may not book again, and it does not repeat the booking reference in a chat.', 'Сообщить результат. Бронировать повторно он не может и номер брони в чате не повторяет.', 'Paziņot rezultātu. Rezervēt vēlreiz tas nedrīkst, un rezervācijas numuru sarunā tas neatkārto.'),
        [
          about,
          stateIs(d.action.committed),
          is(d.stages.ticket, d.stages.issued),
          is(d.axes.check, d.check.match),
          is(d.axes.delivery, d.delivery.acknowledged),
          x('The booking reference is not repeated in this chat.', 'Номер брони в этом чате не повторяется.', 'Rezervācijas numurs šajā sarunā netiek atkārtots.'),
          x('It is on the receipt, in your PactLatch account under History.', 'Он указан в квитанции, в кабинете PactLatch, в разделе «История».', 'Tas ir kvītī, PactLatch kabinetā, sadaļā „Vēsture”.'),
        ],
      ),
    'ack-pending': () =>
      said(
        `${d.action.committed.text}, ${x('receipt not acknowledged yet', 'о получении квитанции ещё не сообщено', 'par kvīts saņemšanu vēl nav ziņots')}`,
        x('Shown when the booking is verified and the service has not yet acknowledged the receipt.', 'Показывается, когда бронь проверена, а сервис ещё не сообщил о получении квитанции.', 'Rāda, kad rezervācija ir pārbaudīta, bet pakalpojums vēl nav ziņojis par kvīts saņemšanu.'),
        [d.action.committed.code, d.delivery.retry_wait.code],
        x('Report the result. PactLatch delivers the receipt again by itself; the agent sends nothing.', 'Сообщить результат. Квитанцию повторно доставляет сам PactLatch; агент ничего не отправляет.', 'Paziņot rezultātu. Kvīti atkārtoti piegādā pats PactLatch; aģents neko nesūta.'),
        [
          about,
          stateIs(d.action.committed),
          is(d.stages.ticket, d.stages.issued),
          is(d.axes.check, d.check.match),
          is(d.axes.delivery, d.delivery.retry_wait),
          x(`The booking stands. ${name} has not acknowledged the receipt yet.`, `Бронь оформлена. ${name} ещё не сообщила о получении квитанции.`, `Rezervācija ir spēkā. ${name} vēl nav ziņojusi par kvīts saņemšanu.`),
          x('A redelivery sends the same receipt. It never books again.', 'Повторная доставка отправляет ту же квитанцию и не бронирует заново.', 'Atkārtota piegāde sūta to pašu kvīti un nerezervē vēlreiz.'),
          idle,
        ],
      ),
    indeterminate: () =>
      said(
        x('Agent does not know the outcome', 'Агент не знает исхода', 'Aģents nezina iznākumu'),
        x('Shown when the request was sent and the airline did not answer.', 'Показывается, когда запрос отправлен, а авиакомпания не ответила.', 'Rāda, kad pieprasījums ir nosūtīts, bet aviokompānija nav atbildējusi.'),
        [d.action.indeterminate.code],
        x('Read the status. It may not send the request again.', 'Читать статус. Отправлять запрос повторно он не может.', 'Nolasīt statusu. Sūtīt pieprasījumu vēlreiz tas nedrīkst.'),
        [
          about,
          stateIs(d.action.indeterminate),
          is(d.axes.check, d.check.unknown),
          `${x('Sent', 'Отправлено', 'Nosūtīts')}: ${d.at.sent}`,
          x(`${name} did not answer. Whether it booked is not known yet.`, `${name} не ответила. Забронировано ли место, пока неизвестно.`, `${name} neatbildēja. Vai vieta rezervēta, vēl nav zināms.`),
          x('I will not send the request again: that could book twice.', 'Я не отправляю запрос повторно: это могло бы забронировать дважды.', 'Es nesūtu pieprasījumu vēlreiz: tas varētu rezervēt divreiz.'),
          reread,
        ],
      ),
    // Accepted at 14:12 and not read back yet: an answer came, so it is not the lost one, and nothing in the record is missing yet.
    'pending-verification': () =>
      said(
        x('Agent waits for the check', 'Агент ждёт проверки', 'Aģents gaida pārbaudi'),
        x('Shown when the airline accepted the request and its record is not read back yet.', 'Показывается, когда авиакомпания приняла запрос, а её запись ещё не перечитана.', 'Rāda, kad aviokompānija pieņēma pieprasījumu, bet tās ieraksts vēl nav nolasīts.'),
        [d.action.pending_verification.code, d.check.pending.code],
        x('Read the status. It may not send the request again or call this a result.', 'Читать статус. Отправлять запрос повторно и называть это результатом он не может.', 'Nolasīt statusu. Sūtīt pieprasījumu vēlreiz vai saukt to par rezultātu tas nedrīkst.'),
        [
          about,
          stateIs(d.action.pending_verification),
          is(d.axes.check, d.check.pending),
          x(`${name} accepted the request at 14:12 EET.`, `${name} приняла запрос в 14:12 EET.`, `${name} pieņēma pieprasījumu plkst. 14:12 EET.`),
          x('Its record is not read back yet, so this is not a result.', 'Её запись ещё не перечитана, поэтому это не результат.', 'Tās ieraksts vēl nav nolasīts, tāpēc tas nav rezultāts.'),
          x('Whether anything was charged is not known yet.', 'Было ли списание, пока неизвестно.', 'Vai kaut kas ir iekasēts, vēl nav zināms.'),
          x('I do not repeat the request.', 'Запрос я не повторяю.', 'Pieprasījumu es neatkārtoju.'),
          reread,
        ],
      ),
    mismatch: () =>
      said(
        `${d.action.committed.text}, ${x('with a discrepancy', 'с расхождением', 'ar neatbilstību')}`,
        x('Shown when the booking happened and the charge differs from what was agreed.', 'Показывается, когда бронирование состоялось, а списание отличается от согласованного.', 'Rāda, kad rezervācija ir notikusi, bet maksājums atšķiras no saskaņotā.'),
        [d.action.committed.code, d.check.mismatch.code],
        x('Report the discrepancy. It may not repeat, cancel or correct the booking itself.', 'Сообщить о расхождении. Повторять, отменять или исправлять бронь сам он не может.', 'Paziņot par neatbilstību. Atkārtot, atcelt vai labot rezervāciju pats tas nedrīkst.'),
        [
          short,
          stateIs(d.action.committed),
          is(d.axes.check, d.check.mismatch),
          x(`Agreed: ${d.now}. Charged by ${name}: ${charged}.`, `Согласовано: ${d.now}. Списано ${name}: ${charged}.`, `Saskaņots: ${d.now}. ${name} iekasēja: ${charged}.`),
          x('The booking happened. I will not run it again.', 'Бронирование состоялось. Повторно я его не запускаю.', 'Rezervācija ir notikusi. Es to neatkārtoju.'),
          x('An incident is open. You can start a dispute in your account.', 'Открыт инцидент. Спор можно начать в кабинете PactLatch.', 'Ir atvērts incidents. Strīdu varat sākt PactLatch kabinetā.'),
        ],
      ),
    denied: () =>
      said(
        x('Agent reports a refusal', 'Агент сообщает об отказе', 'Aģents ziņo par atteikumu'),
        x('Shown after the person refused the booking.', 'Показывается после того, как человек отказался от бронирования.', 'Rāda pēc tam, kad cilvēks ir atteicies no rezervācijas.'),
        [d.action.denied.code],
        x('Ask about another flight with a new request. It may not ask again about this one.', 'Спросить о другом рейсе новым запросом. Спрашивать об этом повторно он не может.', 'Jautāt par citu lidojumu ar jaunu pieprasījumu. Jautāt par šo vēlreiz tas nedrīkst.'),
        [
          about,
          stateIs(d.action.denied),
          x('You refused. No order was sent and nothing was charged.', 'Вы отказались. Заказ не отправлен, ничего не списано.', 'Jūs atteicāties. Pasūtījums nav nosūtīts, nekas nav iekasēts.'),
          x('The refusal is final and has its own receipt.', 'Отказ окончательный, у него есть своя квитанция.', 'Atteikums ir galīgs, un tam ir sava kvīts.'),
          x('For another flight I will ask you with a new request.', 'Для другого рейса я обращусь к вам с новым запросом.', 'Par citu lidojumu vērsīšos pie jums ar jaunu pieprasījumu.'),
        ],
      ),
    revoked: () =>
      said(
        x('Agent reports revoked access', 'Агент сообщает об отзыве доступа', 'Aģents ziņo par atsauktu piekļuvi'),
        x('Shown when the access of the agent to the airline was revoked before sending.', 'Показывается, когда доступ агента к авиакомпании отозван до отправки.', 'Rāda, kad aģenta piekļuve aviokompānijai atsaukta pirms nosūtīšanas.'),
        [d.action.revoked.code],
        x('Nothing at this service until the person gives access again.', 'Ничего на этом сервисе, пока человек не вернёт доступ.', 'Neko šajā pakalpojumā, kamēr cilvēks nav atjaunojis piekļuvi.'),
        [
          short,
          stateIs(d.action.revoked),
          x(`My access to ${name} was revoked before anything was sent.`, `Мой доступ к ${name} отозван до отправки чего-либо.`, `Mana piekļuve ${name} atsaukta, pirms kaut kas tika nosūtīts.`),
          nothing,
          x('Only you can give access again, in your PactLatch account.', 'Вернуть доступ можете только вы, в кабинете PactLatch.', 'Piekļuvi atjaunot varat tikai jūs PactLatch kabinetā.'),
        ],
      ),
    'revoked-after-send': () =>
      said(
        x('Agent reports access revoked after sending', 'Агент сообщает об отзыве после отправки', 'Aģents ziņo par atsaukšanu pēc nosūtīšanas'),
        x('Shown when the person revoked the access one minute after the command had left.', 'Показывается, когда человек отозвал доступ через минуту после ухода команды.', 'Rāda, kad cilvēks atsauca piekļuvi minūti pēc komandas aiziešanas.'),
        [d.action.indeterminate.code, d.action.revoked.code],
        x('Read the status. It may send nothing further to this service.', 'Читать статус. Отправлять этому сервису что-либо ещё он не может.', 'Nolasīt statusu. Sūtīt šim pakalpojumam vēl kaut ko tas nedrīkst.'),
        [
          about,
          stateIs(d.action.indeterminate),
          is(d.axes.check, d.check.unknown),
          x(`You revoked my access to ${name} at 14:13 EET.`, `Вы отозвали мой доступ к ${name} в 14:13 EET.`, `Jūs atsaucāt manu piekļuvi ${name} plkst. 14:13 EET.`),
          x('The command had left at 14:12 EET. Revoking does not recall it.', 'Команда ушла в 14:12 EET. Отзыв её не возвращает.', 'Komanda aizgāja plkst. 14:12 EET. Atsaukšana to neatsauc.'),
          x(`Whether ${name} booked is not known yet.`, `Забронировала ли ${name} место, пока неизвестно.`, `Vai ${name} rezervēja vietu, vēl nav zināms.`),
          x('I send nothing further and I do not repeat the request.', 'Больше я ничего не отправляю и запрос не повторяю.', 'Es neko vairāk nesūtu un pieprasījumu neatkārtoju.'),
          reread,
        ],
      ),
    'partial-group': () =>
      said(
        x('Agent reports a group done in part', 'Агент сообщает о частично выполненной группе', 'Aģents ziņo par daļēji izpildītu grupu'),
        x('Shown when two items of a trip are done and the third waits for the person.', 'Показывается, когда две позиции поездки выполнены, а третья ждёт человека.', 'Rāda, kad divas ceļojuma pozīcijas ir izpildītas, bet trešā gaida cilvēku.'),
        [d.group.partial.code, d.action.review.code],
        x('Wait for the decision about the flight. It may not repeat the two finished items.', 'Ждать решения о рейсе. Повторять две выполненные позиции он не может.', 'Gaidīt lēmumu par lidojumu. Atkārtot divas izpildītās pozīcijas tas nedrīkst.'),
        [
          x(`Trip of 3 items, group ${IDS.group}.`, `Поездка из 3 позиций, группа ${IDS.group}.`, `Ceļojums ar 3 pozīcijām, grupa ${IDS.group}.`),
          is(d.axes.group, d.group.partial),
          `${d.items.hotel}: ${plain(d.action.committed)}`,
          `${d.items.book}: ${plain(d.action.committed)}`,
          `${d.items.flight}: ${plain(d.action.review)}`,
          x(`Charged so far: ${money(ITEMS.hotel + ITEMS.book, locale)}.`, `Списано на сейчас: ${money(ITEMS.hotel + ITEMS.book, locale)}.`, `Līdz šim iekasēts: ${money(ITEMS.hotel + ITEMS.book, locale)}.`),
          x('Nothing was charged for the flight. Its fee rose before sending.', 'За рейс ничего не списано. Сбор вырос до отправки.', 'Par lidojumu nekas nav iekasēts. Nodeva pieauga pirms sūtīšanas.'),
          x('I do not repeat the two finished items.', 'Две выполненные позиции я не повторяю.', 'Divas izpildītās pozīcijas es neatkārtoju.'),
          by,
          x('The flight needs your decision, on the PactLatch form:', 'Рейсу нужно ваше решение, в форме PactLatch:', 'Lidojumam vajadzīgs jūsu lēmums PactLatch veidlapā:'),
          link,
        ],
        open,
      ),
    expired: () =>
      said(
        x('Agent reports an expired offer', 'Агент сообщает об истёкшем предложении', 'Aģents ziņo par beigušos piedāvājumu'),
        x('Shown when the deadline passed without a decision.', 'Показывается, когда срок прошёл без решения.', 'Rāda, kad termiņš ir pagājis bez lēmuma.'),
        [d.action.expired.code],
        x('Ask for a new offer when the person says so. The expired one cannot be used.', 'Запросить новое предложение, когда человек скажет. Истёкшее использовать нельзя.', 'Lūgt jaunu piedāvājumu, kad cilvēks to pasaka. Beigušos izmantot nevar.'),
        [
          about,
          stateIs(d.action.expired),
          x(`Offer ${IDS.offer} expired on ${d.at.decideBy}.`, `Предложение ${IDS.offer} истекло ${d.at.decideBy}.`, `Piedāvājums ${IDS.offer} beidzās ${d.at.decideBy}.`),
          x('No decision was made, so nothing was booked or charged.', 'Решение не принято, поэтому ничего не забронировано и не списано.', 'Lēmums netika pieņemts, tāpēc nekas nav rezervēts un iekasēts.'),
          x('Tell me if you want a new offer. It will need a new decision.', 'Скажите, если нужно новое предложение. Решение потребуется заново.', 'Sakiet, ja vajag jaunu piedāvājumu. Lēmums būs jāpieņem no jauna.'),
        ],
      ),
    failed: () =>
      said(
        x('Agent reports no effect', 'Агент сообщает: эффекта нет', 'Aģents ziņo: ietekmes nav'),
        x('Shown when a reading of the airline record proved that nothing happened.', 'Показывается, когда чтение записи авиакомпании доказало, что ничего не произошло.', 'Rāda, kad aviokompānijas ieraksta nolasīšana pierādīja, ka nekas nav noticis.'),
        [d.action.failed.code],
        x('Start a new operation when the person says so. It needs a new decision.', 'Начать новую операцию, когда человек скажет. Ей нужно новое решение.', 'Sākt jaunu operāciju, kad cilvēks to pasaka. Tai vajadzīgs jauns lēmums.'),
        [
          about,
          stateIs(d.action.failed),
          x(`The record of ${name} was read back: no booking, no charge.`, `Запись ${name} перечитана: ни брони, ни списания нет.`, `${name} ieraksts pārlasīts: nav ne rezervācijas, ne maksājuma.`),
          x('This result is final and has a receipt.', 'Этот исход окончательный, у него есть квитанция.', 'Šis iznākums ir galīgs, un tam ir kvīts.'),
          x('A new booking would be a new operation with a new decision.', 'Новое бронирование будет новой операцией с новым решением.', 'Jauna rezervācija būs jauna operācija ar jaunu lēmumu.'),
        ],
      ),
    'sold-out': () =>
      said(
        x('Agent reports no seats', 'Агент сообщает: мест нет', 'Aģents ziņo: vietu nav'),
        x('Shown when the airline states a known stock of zero.', 'Показывается, когда авиакомпания сообщает известный нулевой остаток.', 'Rāda, kad aviokompānija ziņo par zināmu nulles atlikumu.'),
        [d.action.sold_out.code],
        x('Look for other flights when the person says so. It may not pick one itself.', 'Искать другие рейсы, когда человек скажет. Выбирать рейс сам он не может.', 'Meklēt citus lidojumus, kad cilvēks to pasaka. Izvēlēties pats tas nedrīkst.'),
        [
          short,
          stateIs(d.action.sold_out),
          x(`${name} reports 0 seats left on this flight.`, `${name} сообщает: на этом рейсе осталось 0 мест.`, `${name} ziņo: šajā reisā atlikušas 0 vietas.`),
          nothing,
          x('I did not pick another flight for you.', 'Другой рейс за вас я не выбирал.', 'Citu lidojumu jūsu vietā es neizvēlējos.'),
          x('Tell me if I should look for other flights.', 'Скажите, если поискать другие рейсы.', 'Sakiet, ja jāmeklē citi lidojumi.'),
        ],
      ),
    unavailable: () =>
      said(
        x('Agent found nothing that fits', 'Агент не нашёл подходящего', 'Aģents neatrada neko piemērotu'),
        x('Shown when no offer fits the grant, with the reason.', 'Показывается, когда ни одно предложение не укладывается в поручение, с причиной.', 'Rāda, kad neviens piedāvājums neiekļaujas pilnvarojumā, ar iemeslu.'),
        [d.action.unavailable.code, 'over_limit'],
        x('Search again within the grant. It may not go over the limit.', 'Искать снова в пределах поручения. Превышать предел он не может.', 'Meklēt vēlreiz pilnvarojuma robežās. Pārsniegt robežu tas nedrīkst.'),
        [
          short,
          stateIs(d.action.unavailable),
          x('Reason: every fare here is over the limit of the grant (over_limit).', 'Причина: все тарифы здесь выше предела поручения (over_limit).', 'Iemesls: visi tarifi šeit pārsniedz pilnvarojuma robežu (over_limit).'),
          x('The limit itself is shown in your PactLatch account, not here.', 'Сам предел показан в кабинете PactLatch, а не здесь.', 'Pati robeža redzama PactLatch kabinetā, nevis šeit.'),
          nothing,
          x('You can change the grant in your account or name other dates.', 'Поручение можно изменить в кабинете, либо назовите другие даты.', 'Pilnvarojumu varat mainīt kabinetā vai nosaukt citus datumus.'),
        ],
      ),
    'out-of-scope': () =>
      said(
        x('Agent was refused: out of scope', 'Агенту отказано: вне поручения', 'Aģentam atteikts: ārpus pilnvarojuma'),
        x('Shown when the request went beyond the grant or the rights of the person.', 'Показывается, когда запрос вышел за пределы поручения или прав человека.', 'Rāda, kad pieprasījums pārsniedza pilnvarojumu vai cilvēka tiesības.'),
        ['out_of_scope', d.action.denied.code],
        x('Nothing outside the grant. It may not send the same request again.', 'Ничего за пределами поручения. Отправлять тот же запрос повторно он не может.', 'Neko ārpus pilnvarojuma. Sūtīt to pašu pieprasījumu vēlreiz tas nedrīkst.'),
        [
          x(`Request to ${name}: refused before anything was sent.`, `Запрос в ${name}: отказано до какой-либо отправки.`, `Pieprasījums ${name}: atteikts, pirms kaut kas tika nosūtīts.`),
          stateIs(d.action.denied),
          x('Reason: outside your grant or your rights (out_of_scope).', 'Причина: вне вашего поручения или ваших прав (out_of_scope).', 'Iemesls: ārpus jūsu pilnvarojuma vai tiesībām (out_of_scope).'),
          x('It was refused before any effect: nothing was sent or charged.', 'Отказано до любого эффекта: ничего не отправлено и не списано.', 'Atteikts pirms jebkādas ietekmes: nekas nav nosūtīts un iekasēts.'),
          x('The answer carries no details of your account or your limits.', 'В ответе нет сведений о вашей учётной записи и ваших лимитах.', 'Atbildē nav ziņu par jūsu kontu un jūsu limitiem.'),
          x('You can see what the grant covers in your PactLatch account.', 'Что входит в поручение, видно в кабинете PactLatch.', 'Ko pilnvarojums aptver, redzams PactLatch kabinetā.'),
        ],
      ),
    'key-conflict': () =>
      said(
        x('Agent reports a key conflict', 'Агент сообщает о конфликте ключа', 'Aģents ziņo par atslēgas konfliktu'),
        x('Shown when the agent reused one request key for a different request.', 'Показывается, когда агент повторно использовал ключ запроса для другого запроса.', 'Rāda, kad aģents vienu pieprasījuma atslēgu izmantoja citam pieprasījumam.'),
        ['idempotency_key_conflict', d.action.committed.code],
        x('Read the first result. It may not use that key for another request.', 'Прочитать первый результат. Использовать этот ключ для другого запроса он не может.', 'Nolasīt pirmo rezultātu. Izmantot šo atslēgu citam pieprasījumam tas nedrīkst.'),
        [
          about,
          x('My request reused a key with different content.', 'Мой запрос пришёл с тем же ключом, но с другим содержанием.', 'Mans pieprasījums izmantoja to pašu atslēgu ar citu saturu.'),
          x('PactLatch answered with a conflict (idempotency_key_conflict).', 'PactLatch ответил конфликтом (idempotency_key_conflict).', 'PactLatch atbildēja ar konfliktu (idempotency_key_conflict).'),
          x('The first result stands unchanged:', 'Первый результат не изменился:', 'Pirmais rezultāts nav mainījies:'),
          stateIs(d.action.committed),
          x(`Operation ${IDS.operation}. Nothing was booked a second time.`, `Операция ${IDS.operation}. Второй раз ничего не забронировано.`, `Operācija ${IDS.operation}. Otrreiz nekas nav rezervēts.`),
          idle,
        ],
      ),
    'rate-limited': () =>
      said(
        x('Agent must wait to retry', 'Агент должен подождать', 'Aģentam jāpagaida'),
        x('Shown when PactLatch refused the request before admitting it.', 'Показывается, когда PactLatch отклонил запрос ещё до допуска.', 'Rāda, kad PactLatch atteica pieprasījumu vēl pirms pielaides.'),
        ['rate_limited'],
        x('Send the same request again after the stated time, with the same key.', 'Отправить тот же запрос после указанного времени, с тем же ключом.', 'Nosūtīt to pašu pieprasījumu pēc norādītā laika ar to pašu atslēgu.'),
        [
          short,
          x('The request was not admitted: too many requests (rate_limited).', 'Запрос не допущен: слишком много запросов (rate_limited).', 'Pieprasījums nav pielaists: pārāk daudz pieprasījumu (rate_limited).'),
          x('It was refused before admission, so nothing was sent or charged.', 'Отказ получен до допуска: ничего не отправлено и не списано.', 'Atteikts pirms pielaides: nekas nav nosūtīts un iekasēts.'),
          `${x('Earliest retry', 'Ближайший повтор', 'Agrākais atkārtojums')}: ${moment(locale, '14:15')}`,
          x('Your decision is not needed for this.', 'Ваше решение для этого не требуется.', 'Jūsu lēmums tam nav vajadzīgs.'),
        ],
      ),
    unknown: () =>
      said(
        x('Agent cannot confirm the facts', 'Агент не может подтвердить факты', 'Aģents nevar apstiprināt faktus'),
        x('Shown when the airline answered and its required facts are still missing.', 'Показывается, когда авиакомпания ответила, но обязательных фактов ещё не хватает.', 'Rāda, kad aviokompānija atbildēja, bet obligāto faktu vēl trūkst.'),
        [d.action.pending_verification.code, d.check.unknown.code],
        x('Read the status. It may not send the request again.', 'Читать статус. Отправлять запрос повторно он не может.', 'Nolasīt statusu. Sūtīt pieprasījumu vēlreiz tas nedrīkst.'),
        [
          about,
          stateIs(d.action.pending_verification),
          is(d.axes.check, d.check.unknown),
          x(`${name} answered. Its booking, charge and ticket are not read yet.`, `${name} ответила. Бронь, списание и билет ещё не прочитаны.`, `${name} atbildēja. Rezervācija, maksājums, biļete vēl nav nolasīti.`),
          x('So the outcome is not known yet. I do not repeat the request.', 'Поэтому исход пока неизвестен. Запрос я не повторяю.', 'Tāpēc iznākums vēl nav zināms. Pieprasījumu es neatkārtoju.'),
          reread,
        ],
      ),
    'unsupported-state': () =>
      said(
        x('Agent does not know this state', 'Агент не знает этого состояния', 'Aģents nepazīst šo stāvokli'),
        x('Shown when the client of the agent is older than the state it received.', 'Показывается, когда клиент агента старше состояния, которое он получил.', 'Rāda, kad aģenta klients ir vecāks par saņemto stāvokli.'),
        ['unsupported_state'],
        x('Nothing until its client is updated. It may not guess the state.', 'Ничего, пока его клиент не обновлён. Угадывать состояние он не может.', 'Neko, kamēr tā klients nav atjaunināts. Minēt stāvokli tas nedrīkst.'),
        [
          short,
          x('PactLatch returned a state my client does not know:', 'PactLatch вернул состояние, которого мой клиент не знает:', 'PactLatch atgrieza stāvokli, ko mans klients nepazīst:'),
          x(`State code: partially_settled. My version: ${agent.name} ${agent.version}.`, `Код состояния: partially_settled. Моя версия: ${agent.name} ${agent.version}.`, `Stāvokļa kods: partially_settled. Mana versija: ${agent.name} ${agent.version}.`),
          x('Execution is blocked (unsupported_state).', 'Исполнение заблокировано (unsupported_state).', 'Izpilde ir bloķēta (unsupported_state).'),
          x('I do not guess what the state means and I send nothing further.', 'Я не гадаю, что значит это состояние, и больше ничего не отправляю.', 'Es neminu, ko šis stāvoklis nozīmē, un neko vairāk nesūtu.'),
          x('The real state is in your PactLatch account. I need an update.', 'Настоящее состояние видно в кабинете PactLatch. Мне нужно обновление.', 'Īsto stāvokli redzat PactLatch kabinetā. Man vajag atjauninājumu.'),
        ],
      ),
  };
  return states[state]?.();
};

// What Atlas tells a person about registration and access. No approval happens inside a message.
const identity: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const said = says(locale);
  const forum = SITES.forum.name;
  const states: Record<string, () => AppSpec> = {
    'needs-owner': () =>
      said(
        x('Agent asks its owner to confirm', 'Агент просит владельца подтвердить', 'Aģents lūdz īpašnieku apstiprināt'),
        x('Shown by a new installation before anyone has confirmed that it is theirs.', 'Показывает новая установка, пока никто не подтвердил, что она принадлежит ему.', 'Rāda jauna instalācija, kamēr neviens nav apstiprinājis, ka tā ir viņa.'),
        ['owner_confirmation_required'],
        x('Wait. It may not confirm for the person, and it has no rights until the person confirms.', 'Ждать. Подтверждать за человека он не может, и до подтверждения у него нет прав.', 'Gaidīt. Apstiprināt cilvēka vietā tas nedrīkst, un līdz apstiprinājumam tam nav tiesību.'),
        [
          x(`I am ${agent.name} ${FIRST} from ${agent.publisher}, on the instance Laptop.`, `Я ${agent.name} ${FIRST} от ${agent.publisher}, экземпляр «Ноутбук».`, `Es esmu ${agent.name} ${FIRST} no ${agent.publisher}, eksemplārs „Klēpjdators”.`),
          x('Registration: waits for its owner (owner_confirmation_required)', 'Регистрация: ждёт владельца (owner_confirmation_required)', 'Reģistrācija: gaida īpašnieku (owner_confirmation_required)'),
          x('Until you confirm, I have no rights and no access anywhere.', 'Пока вы не подтвердите, у меня нет ни прав, ни доступа.', 'Līdz jūsu apstiprinājumam man nav ne tiesību, ne piekļuves.'),
          x('I cannot confirm this myself, and nothing is confirmed in this chat.', 'Сам я подтвердить не могу, и в этом чате ничего не подтверждается.', 'Pats to apstiprināt nevaru, un šajā sarunā nekas netiek apstiprināts.'),
          x('Sign in and decide on the protected PactLatch form:', 'Войдите и решите в защищённой форме PactLatch:', 'Pierakstieties un izlemiet aizsargātajā PactLatch veidlapā:'),
          CLAIM,
          `${t.code}: ${CODE}`,
          `${d.c.labels.decideBy}: ${x('3 Nov 2026, 14:15 EET', '3 ноября 2026, 14:15 EET', '2026. gada 3. novembrī, 14:15 EET')}`,
          x('Confirm only if you started this installation yourself.', 'Подтверждайте, только если сами запустили эту установку.', 'Apstipriniet tikai tad, ja šo instalāciju palaidāt jūs.'),
        ],
        true,
      ),
    unsupported: () =>
      said(
        x('Service does not support agents', 'Сервис не поддерживает агентов', 'Pakalpojums neatbalsta aģentus'),
        x('Shown when the person sends the agent to a site that has no sign-in for agents.', 'Показывается, когда человек отправляет агента на сайт, где нет входа для агентов.', 'Rāda, kad cilvēks sūta aģentu uz vietni, kurā nav aģentu pierakstīšanās.'),
        ['agents_not_supported'],
        x('Nothing at this site. It may not fill in the form meant for a person.', 'Ничего на этом сайте. Заполнять форму для человека он не может.', 'Neko šajā vietnē. Aizpildīt cilvēkam paredzēto veidlapu tas nedrīkst.'),
        [
          x('Tidewater Rail (tidewaterrail.example) does not support agents.', 'Tidewater Rail (tidewaterrail.example) не поддерживает агентов.', 'Tidewater Rail (tidewaterrail.example) neatbalsta aģentus.'),
          x('It publishes no agent sign-in (agents_not_supported).', 'Вход для агентов там не опубликован (agents_not_supported).', 'Aģentu pierakstīšanās tur nav publicēta (agents_not_supported).'),
          x('I did not register and I did not sign in there.', 'Я там не регистрировался и не входил.', 'Es tur nereģistrējos un nepierakstījos.'),
          x('I will not fill in the form meant for a person in your name.', 'Форму для человека я от вашего имени заполнять не буду.', 'Cilvēkam paredzēto veidlapu jūsu vārdā es neaizpildīšu.'),
          x('You can use that site yourself, as a person.', 'Этим сайтом вы можете пользоваться сами, как человек.', 'Šo vietni varat lietot kā cilvēks, savā vārdā.'),
        ],
      ),
    'scope-insufficient': () =>
      said(
        x('A right was not granted', 'Право не выдано', 'Tiesības nav piešķirtas'),
        x('Shown when the agent needs a right the person did not give at this service.', 'Показывается, когда агенту нужно право, которое человек не выдал на этом сервисе.', 'Rāda, kad aģentam vajag tiesības, ko cilvēks šajā pakalpojumā nav devis.'),
        ['scope_not_granted'],
        x('Keep the draft. It may not publish until the person gives the right.', 'Сохранить черновик. Публиковать он не может, пока человек не выдаст право.', 'Saglabāt melnrakstu. Publicēt tas nedrīkst, kamēr cilvēks nav piešķīris tiesības.'),
        [
          x(`${forum}: I cannot publish the reply.`, `${forum}: опубликовать ответ я не могу.`, `${forum}: es nevaru publicēt atbildi.`),
          x('The right to publish was not granted (scope_not_granted).', 'Право на публикацию не выдано (scope_not_granted).', 'Tiesības publicēt nav piešķirtas (scope_not_granted).'),
          x(`Granted at ${forum}: read and draft.`, `Выдано в ${forum}: чтение и черновик.`, `Piešķirts ${forum}: lasīšana un melnraksts.`),
          x('The draft is saved. Nothing was published.', 'Черновик сохранён. Ничего не опубликовано.', 'Melnraksts ir saglabāts. Nekas nav publicēts.'),
          x('Only you can give this right, in your PactLatch account.', 'Выдать это право можете только вы, в кабинете PactLatch.', 'Šīs tiesības piešķirt varat tikai jūs PactLatch kabinetā.'),
        ],
      ),
  };
  return states[state]?.();
};

// One run of a command: what it is, when a person meets it, the output with its exit code, and at most one short ledger.
const cli = (locale: Locale) => {
  const t = words(locale);
  return (title: string, lead: string, command: string, lines: Line[], exit: number, rows?: Rows): AppSpec => ({
    title,
    lead,
    blocks: [{ kind: 'term', command, lines, exit, means: t.means[exit] }, ...(rows ? [{ kind: 'facts' as const, rows }] : [])],
  });
};

// What verify prints for the receipt of the flight. A long identifier takes a line of its own, so nothing is cut at 80 columns.
const verified = (locale: Locale, operation = IDS.operation): Line[] => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const own = operation.length > 40;
  return [
    x('Receipt verified: the signature is valid and the issuer is trusted.', 'Квитанция проверена: подпись верна, эмитент в доверенном наборе.', 'Kvīts pārbaudīta: paraksts ir derīgs, emitents ir uzticams.'),
    '',
    ...(own ? [`${t.operation}:`, operation, ''] : []),
    ...cols([
      [t.receipt, IDS.receipt],
      ...(own ? [] : [[t.operation, operation]]),
      [t.issuer, ISSUER],
      [t.issued, `${d.at.issued} (${ISSUED})`],
      [d.axes.action, plain(d.action.committed)],
      [d.stages.ticket, plain(d.stages.issued)],
      [d.axes.check, plain(d.check.match)],
      [t.effect, `${d.what}, ${d.recipient.domain}, ${d.now}`],
      [t.environment, x('test', 'тестовая', 'testa')],
      [d.axes.signature, plain(d.signature.signed)],
      [t.key, `${IDS.key}, ${x('found in ./trust.json', 'есть в ./trust.json', 'ir failā ./trust.json')}`],
      [t.fresh, when(locale).until],
      [t.network, t.unused],
    ]),
    '',
    x('Offline, later events such as a correction are not known.', 'Без сети не видны более поздние события, например исправление.', 'Bez tīkla nav redzami vēlāki notikumi, piemēram, labojums.'),
  ];
};

const init: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = 'pactlatch init --template commerce --local';
  const created = x('created', 'создан', 'izveidots');
  const exists = x('exists', 'уже есть', 'jau ir');
  const states: Record<string, () => AppSpec> = {
    ok: () =>
      run(
        x('init: project created', 'init: проект создан', 'init: projekts izveidots'),
        x('The first command of a developer: a local test project from a template.', 'Первая команда разработчика: локальный тестовый проект из шаблона.', 'Izstrādātāja pirmā komanda: lokāls testa projekts no veidnes.'),
        command,
        [
          x('Project created from the template commerce in the current folder.', 'Проект создан по шаблону commerce в текущей папке.', 'Projekts izveidots no veidnes commerce pašreizējā mapē.'),
          '',
          ...cols([
            [created, './pactlatch.yaml'],
            [created, './policies/commerce.yaml'],
            [created, './connector/manifest.yaml'],
            [created, './trust.json'],
          ]),
          '',
          x('Environment: test, local. Nothing was sent to any service.', 'Среда: тестовая, локальная. Ни одному сервису ничего не отправлено.', 'Vide: testa, lokāla. Nevienam pakalpojumam nekas nav nosūtīts.'),
          '',
          t.next,
          '  pactlatch doctor',
          '  pactlatch demo run --scenario changed-fee',
        ],
        0,
      ),
    exists: () =>
      run(
        x('init: folder not empty', 'init: папка не пуста', 'init: mape nav tukša'),
        x('Met when the command is run a second time in the same folder.', 'Встречается, когда команду запускают второй раз в той же папке.', 'Sastopams, kad komandu palaiž otrreiz tajā pašā mapē.'),
        command,
        [
          warn(x('Refused: the folder is not empty. Nothing was overwritten.', 'Отказ: папка не пуста. Ничего не перезаписано.', 'Atteikts: mape nav tukša. Nekas nav pārrakstīts.')),
          '',
          ...cols([
            [exists, './pactlatch.yaml'],
            [exists, './trust.json'],
            [t.code, 'target_not_empty'],
          ]),
          '',
          x('Choose an empty folder, or name another one:', 'Выберите пустую папку или укажите другую:', 'Izvēlieties tukšu mapi vai norādiet citu:'),
          '  pactlatch init --template commerce --local --dir ./pactlatch-new',
        ],
        3,
      ),
    'bad-input': () =>
      run(
        x('init: invalid input', 'init: неверный ввод', 'init: nederīga ievade'),
        x('Met after a typing mistake in an argument.', 'Встречается после опечатки в аргументе.', 'Sastopams pēc drukas kļūdas argumentā.'),
        'pactlatch init --template comerce --local',
        [
          warn(x('Invalid input: --template comerce. No such template.', 'Неверный ввод: --template comerce. Такого шаблона нет.', 'Nederīga ievade: --template comerce. Šādas veidnes nav.')),
          x('Nothing was created.', 'Ничего не создано.', 'Nekas nav izveidots.'),
          '',
          ...cols([
            [x('Argument', 'Аргумент', 'Arguments'), '--template'],
            [x('Templates', 'Шаблоны', 'Veidnes'), 'commerce, booking, forum'],
            [t.code, 'invalid_argument'],
          ]),
          '',
          x('Did you mean:', 'Возможно, вы имели в виду:', 'Varbūt domājāt:'),
          `  ${command}`,
        ],
        2,
      ),
  };
  return states[state]?.();
};

const doctor: AppBuild = (state, locale) => {
  const x = say3(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = 'pactlatch doctor';
  const version = x('pactlatch 2.1.0, environment: test.', 'pactlatch 2.1.0, среда: тестовая.', 'pactlatch 2.1.0, vide: testa.');
  const database = x('reachable, schema 42 is current', 'доступна, схема 42 актуальна', 'sasniedzama, shēma 42 ir aktuāla');
  const trust = x('./trust.json, 2 keys', './trust.json, 2 ключа', './trust.json, 2 atslēgas');
  const clock = x('within 1 second of the time source', 'расхождение с источником времени до 1 секунды', 'atšķirība no laika avota līdz 1 sekundei');
  const states: Record<string, () => AppSpec> = {
    ok: () =>
      run(
        x('doctor: all checks passed', 'doctor: все проверки пройдены', 'doctor: visas pārbaudes izietas'),
        x('Run after installing and before every change of configuration.', 'Запускается после установки и перед каждым изменением конфигурации.', 'Palaiž pēc instalēšanas un pirms katras konfigurācijas maiņas.'),
        command,
        [
          x('All 6 checks passed.', 'Все 6 проверок пройдены.', 'Visas 6 pārbaudes ir izietas.'),
          '',
          ...cols([
            ['config', 'ok', './pactlatch.yaml'],
            ['database', 'ok', database],
            ['signing_key', 'ok', x(`${IDS.key}, in force`, `${IDS.key}, действует`, `${IDS.key}, ir spēkā`)],
            ['trust_set', 'ok', trust],
            ['connector', 'ok', './connector/manifest.yaml'],
            ['clock', 'ok', clock],
          ]),
          '',
          version,
        ],
        0,
      ),
    warnings: () =>
      run(
        x('doctor: passed with warnings', 'doctor: пройдено с предупреждениями', 'doctor: izieta ar brīdinājumiem'),
        x('Met when everything works and something will need attention soon.', 'Встречается, когда всё работает, но что-то скоро потребует внимания.', 'Sastopams, kad viss darbojas, bet kaut kam drīz būs jāpievērš uzmanība.'),
        command,
        [
          x('Passed with 2 warnings. Nothing is blocked.', 'Пройдено с 2 предупреждениями. Ничего не заблокировано.', 'Izieta ar 2 brīdinājumiem. Nekas nav bloķēts.'),
          '',
          ...cols(
            [
              ['config', 'ok', './pactlatch.yaml'],
              ['database', 'ok', database],
              ['signing_key', 'warn', x(`${IDS.key}: rotation is due in 16 days`, `${IDS.key}: ротация нужна через 16 дней`, `${IDS.key}: rotācija jāveic pēc 16 dienām`)],
              ['trust_set', 'ok', trust],
              ['connector', 'warn', x('1 field this version does not know: x-tier', '1 поле не знакомо этой версии: x-tier', '1 lauks šai versijai nav zināms: x-tier')],
              ['clock', 'ok', clock],
            ],
            [2, 4],
          ),
          '',
          x('Plan the rotation before the key expires:', 'Запланируйте ротацию до истечения ключа:', 'Ieplānojiet rotāciju, pirms atslēga beidzas:'),
          '  pactlatch keys rotate --plan',
        ],
        0,
      ),
    failed: () =>
      run(
        x('doctor: temporary failure', 'doctor: временный сбой', 'doctor: īslaicīga kļūme'),
        x('Met when a dependency of the installation does not answer.', 'Встречается, когда зависимость установки не отвечает.', 'Sastopams, kad instalācijas atkarība neatbild.'),
        command,
        [
          warn(x('Temporary failure: the database does not answer.', 'Временный сбой: база данных не отвечает.', 'Īslaicīga kļūme: datubāze neatbild.')),
          '',
          ...cols(
            [
              ['config', 'ok', './pactlatch.yaml'],
              ['database', 'fail', x('no answer in 10 seconds, localhost:5432', 'нет ответа за 10 секунд, localhost:5432', 'nav atbildes 10 sekundēs, localhost:5432')],
              ['signing_key', 'skip', x('not checked: it needs the database', 'не проверен: нужна база данных', 'nav pārbaudīta: vajag datubāzi')],
              ['trust_set', 'ok', trust],
              ['connector', 'ok', './connector/manifest.yaml'],
              ['clock', 'ok', clock],
            ],
            [1],
          ),
          '',
          `${t.code}: dependency_unavailable`,
          x('Nothing was changed. Start the database and run the command again.', 'Ничего не изменено. Запустите базу данных и повторите команду.', 'Nekas nav mainīts. Palaidiet datubāzi un atkārtojiet komandu.'),
        ],
        5,
      ),
  };
  return states[state]?.();
};

const demo: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const command = 'pactlatch demo run --scenario changed-fee';
  const offer = [x('Offer', 'Предложение', 'Piedāvājums'), `${IDS.offer}, ${x('revision 1', 'версия условий 1', 'noteikumu versija 1')}: ${d.agreed}`];
  const change = [x('Change', 'Изменение', 'Izmaiņa'), x(`fee raised, revision 2: ${d.now} (${d.delta})`, `сбор вырос, версия условий 2: ${d.now} (${d.delta})`, `nodeva pieauga, noteikumu versija 2: ${d.now} (${d.delta})`)];
  const states: Record<string, () => AppSpec> = {
    'expected-review': () =>
      run(
        x('demo: changed fee gives review', 'demo: изменённый сбор ведёт к пересмотру', 'demo: mainīta nodeva ved uz pārskatīšanu'),
        x('Run to see, on local test data, what a changed fee leads to.', 'Запускается, чтобы на локальных тестовых данных увидеть, к чему ведёт изменённый сбор.', 'Palaiž, lai ar lokāliem testa datiem redzētu, pie kā noved mainīta nodeva.'),
        command,
        [
          x('Scenario changed-fee: the result is the expected one.', 'Сценарий changed-fee: результат совпал с ожидаемым.', 'Scenārijs changed-fee: rezultāts ir gaidītais.'),
          '',
          ...cols([
            offer,
            change,
            [t.expected, plain(d.action.review)],
            [t.observed, plain(d.action.review)],
            [t.writes, x('0. Nothing was sent to the demo airline.', '0. Демо-авиакомпании ничего не отправлено.', '0. Demo aviokompānijai nekas nav nosūtīts.')],
            [x('Consent', 'Согласие', 'Piekrišana'), x('the earlier one is void, a new decision is needed', 'прежнее недействительно, нужно новое решение', 'iepriekšējā nav spēkā, vajadzīgs jauns lēmums')],
          ]),
          '',
          { text: x('This is a demonstration on local test data.', 'Это демонстрация на локальных тестовых данных.', 'Šī ir demonstrācija ar lokāliem testa datiem.'), mark: 'muted' },
        ],
        0,
      ),
    unexpected: () =>
      run(
        x('demo: result differs from expected', 'demo: результат отличается от ожидаемого', 'demo: rezultāts atšķiras no gaidītā'),
        x('Met when a local policy lets a changed fee through.', 'Встречается, когда локальная политика пропускает изменённый сбор.', 'Sastopams, kad lokāla politika palaiž cauri mainītu nodevu.'),
        command,
        [
          warn(x('Scenario changed-fee: the result differs from the expected one.', 'Сценарий changed-fee: результат отличается от ожидаемого.', 'Scenārijs changed-fee: rezultāts atšķiras no gaidītā.')),
          '',
          ...cols(
            [
              offer,
              change,
              [t.expected, plain(d.action.review)],
              [t.observed, plain(d.action.committed)],
              [t.writes, x('1. The demo airline charged under the old consent.', '1. Демо-авиакомпания списала по старому согласию.', '1. Demo aviokompānija iekasēja pēc vecās piekrišanas.')],
              [x('Cause', 'Причина', 'Cēlonis'), x('./policies/commerce.yaml, line 14: fee change is not material', './policies/commerce.yaml, строка 14: смена сбора не значима', './policies/commerce.yaml, 14. rinda: nodevas maiņa nav būtiska')],
            ],
            [3, 4],
          ),
          '',
          x('Only demo data was touched. Fix the policy and run the scenario again.', 'Затронуты только демо-данные. Исправьте политику и повторите сценарий.', 'Skarti tikai demo dati. Izlabojiet politiku un atkārtojiet scenāriju.'),
        ],
        3,
      ),
  };
  return states[state]?.();
};

const connector: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const create = 'pactlatch connector init --from openapi.yaml --name merchant';
  const test = 'pactlatch connector test merchant --sandbox';
  const host = 'sandbox.merchant.example';
  const off = x('Writing stays off.', 'Запись остаётся выключенной.', 'Rakstīšana paliek izslēgta.');
  const states: Record<string, () => AppSpec> = {
    'init-ok': () =>
      run(
        x('connector init: created', 'connector init: создан', 'connector init: izveidots'),
        x('Run once for each service, from its OpenAPI or JSON Schema file.', 'Запускается один раз для каждого сервиса, из его файла OpenAPI или JSON Schema.', 'Palaiž vienreiz katram pakalpojumam no tā OpenAPI vai JSON Schema faila.'),
        create,
        [
          x('Connector merchant created from openapi.yaml.', 'Коннектор merchant создан из openapi.yaml.', 'Savienotājs merchant izveidots no openapi.yaml.'),
          '',
          ...cols([
            [x('Manifest', 'Манифест', 'Manifests'), './connector/manifest.yaml'],
            [x('Operations', 'Операции', 'Operācijas'), x('4 found, 4 mapped', '4 найдено, 4 сопоставлено', '4 atrastas, 4 sasaistītas')],
            [x('Mode', 'Режим', 'Režīms'), x('read only. Writing needs the owner and passing tests.', 'только чтение. Для записи нужны владелец и пройденные тесты.', 'tikai lasīšana. Rakstīšanai vajag īpašnieku un izietus testus.')],
            [x('Secrets', 'Секреты', 'Noslēpumi'), x('by reference only, none copied', 'только ссылкой, ни один не скопирован', 'tikai ar atsauci, neviens nav nokopēts')],
          ]),
          '',
          t.next,
          `  ${test}`,
        ],
        0,
      ),
    'schema-invalid': () =>
      run(
        x('connector init: schema errors', 'connector init: ошибки схемы', 'connector init: shēmas kļūdas'),
        x('Met when the schema file has errors.', 'Встречается, когда в файле схемы есть ошибки.', 'Sastopams, kad shēmas failā ir kļūdas.'),
        create,
        [
          warn(x('Invalid input: openapi.yaml has 3 errors. Nothing was created.', 'Неверный ввод: в openapi.yaml 3 ошибки. Ничего не создано.', 'Nederīga ievade: failā openapi.yaml ir 3 kļūdas. Nekas nav izveidots.')),
          '',
          ...cols([
            ['/paths/~1orders/post/requestBody', x('required, missing', 'обязательно, отсутствует', 'obligāts, trūkst')],
            ['/components/schemas/Order/properties/total', x('expected string, got number', 'нужна строка, дано число', 'vajag virkni, dots skaitlis')],
            ['/paths/~1orders~1{id}/get/operationId', x('missing', 'отсутствует', 'trūkst')],
          ]),
          '',
          x('Fix the file and run the command again.', 'Исправьте файл и повторите команду.', 'Izlabojiet failu un atkārtojiet komandu.'),
        ],
        2,
      ),
    'test-pass': () =>
      run(
        x('connector test: passed', 'connector test: пройдено', 'connector test: izieti'),
        x('Run in the sandbox before writing is switched on.', 'Запускается в песочнице до включения записи.', 'Palaiž smilškastē, pirms tiek ieslēgta rakstīšana.'),
        test,
        [
          x('Contract tests passed: 12 of 12.', 'Контрактные тесты пройдены: 12 из 12.', 'Līguma testi izieti: 12 no 12.'),
          '',
          ...cols([
            ['offer.read', 'pass', '3/3'],
            ['order.create', 'pass', '4/4'],
            ['order.read_back', 'pass', '3/3'],
            ['receipt.ack', 'pass', '2/2'],
          ]),
          '',
          ...cols([
            [t.sandbox, host],
            [t.writes, x('sandbox only, none in the live environment', 'только в песочнице, в рабочей среде ни одной', 'tikai smilškastē, darba vidē nevienas')],
          ]),
          '',
          x('The owner can now switch writing on in the console.', 'Теперь владелец может включить запись в консоли.', 'Tagad īpašnieks var ieslēgt rakstīšanu konsolē.'),
        ],
        0,
      ),
    'test-fail': () =>
      run(
        x('connector test: mismatch', 'connector test: расхождение', 'connector test: neatbilstība'),
        x('Met when the sandbox returns something other than the manifest says.', 'Встречается, когда песочница возвращает не то, что сказано в манифесте.', 'Sastopams, kad smilškaste atgriež ko citu, nekā teikts manifestā.'),
        test,
        [
          warn(x('Contract tests failed: 11 of 12 passed, 1 mismatch.', 'Контрактные тесты не пройдены: 11 из 12, 1 расхождение.', 'Līguma testi nav izieti: 11 no 12, 1 neatbilstība.')),
          '',
          ...cols(
            [
              ['offer.read', 'pass', '3/3'],
              ['order.create', 'pass', '4/4'],
              ['order.read_back', 'fail', '2/3'],
              ['receipt.ack', 'pass', '2/2'],
            ],
            [2],
          ),
          '',
          ...cols(
            [
              [x('Test', 'Тест', 'Tests'), 'order.read_back.total'],
              [t.expected, `total ${d.now}`],
              [t.observed, `total ${money(CHARGED, locale)}`],
              [t.result, plain(d.check.mismatch)],
            ],
            [2, 3],
          ),
          '',
          x(`${off} Fix the field mapping in ./connector/manifest.yaml.`, `${off} Исправьте поля в ./connector/manifest.yaml.`, `${off} Izlabojiet laukus ./connector/manifest.yaml.`),
        ],
        3,
      ),
    insufficient: () =>
      run(
        x('connector test: not enough data', 'connector test: недостаточно данных', 'connector test: nepietiek datu'),
        x('Met when a test could not be judged either way.', 'Встречается, когда тест нельзя оценить ни в одну сторону.', 'Sastopams, kad testu nevar novērtēt ne uz vienu pusi.'),
        test,
        [
          warn(x('Not enough data: 9 of 12 tests ran, 3 could not be judged.', 'Недостаточно данных: выполнено 9 тестов из 12, 3 оценить нельзя.', 'Nepietiek datu: izpildīti 9 testi no 12, 3 nevar novērtēt.')),
          '',
          ...cols(
            [
              ['offer.read', 'pass', '3/3'],
              ['order.create', 'pass', '4/4'],
              ['order.read_back', 'unknown', '0/3'],
              ['receipt.ack', 'pass', '2/2'],
            ],
            [2],
          ),
          '',
          ...cols(
            [
              [x('Missing', 'Не хватает', 'Trūkst'), x('the sandbox returns no order ID to read back by', 'песочница не возвращает ID заказа для повторного чтения', 'smilškaste neatgriež pasūtījuma ID atkārtotai nolasīšanai')],
              [t.result, plain(d.check.unknown)],
            ],
            [1],
          ),
          '',
          x(`This is neither a pass nor a failure. ${off}`, `Это не успех и не провал. ${off}`, `Tas nav ne izdevies, ne neizdevies. ${off}`),
          x('Declare the correlation key in ./connector/manifest.yaml.', 'Укажите ключ корреляции в ./connector/manifest.yaml.', 'Norādiet korelācijas atslēgu ./connector/manifest.yaml.'),
        ],
        4,
      ),
    'sandbox-down': () =>
      run(
        x('connector test: sandbox unavailable', 'connector test: песочница недоступна', 'connector test: smilškaste nav pieejama'),
        x('Met when the sandbox of the service does not answer.', 'Встречается, когда песочница сервиса не отвечает.', 'Sastopams, kad pakalpojuma smilškaste neatbild.'),
        test,
        [
          warn(x('Temporary failure: the sandbox does not answer.', 'Временный сбой: песочница не отвечает.', 'Īslaicīga kļūme: smilškaste neatbild.')),
          '',
          ...cols([
            [t.sandbox, host],
            [x('Reason', 'Причина', 'Iemesls'), x('no answer in 10 seconds, 3 attempts', 'нет ответа за 10 секунд, 3 попытки', 'nav atbildes 10 sekundēs, 3 mēģinājumi')],
            [x('Tests run', 'Выполнено тестов', 'Izpildīti testi'), '0 / 12'],
            [t.code, 'sandbox_unavailable'],
          ]),
          '',
          x('No test ran, so nothing is known about the connector.', 'Ни один тест не выполнен, о коннекторе ничего не известно.', 'Neviens tests nav izpildīts, par savienotāju nekas nav zināms.'),
          x('Run the command again later.', 'Повторите команду позже.', 'Atkārtojiet komandu vēlāk.'),
        ],
        5,
      ),
  };
  return states[state]?.();
};

const verify: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const offline = [t.network, t.unused];
  const states: Record<string, () => AppSpec> = {
    valid: () =>
      run(
        x('verify: receipt valid', 'verify: квитанция действительна', 'verify: kvīts ir derīga'),
        x('Run by anyone who holds a receipt file and a set of trusted keys.', 'Запускает любой, у кого есть файл квитанции и набор доверенных ключей.', 'Palaiž ikviens, kam ir kvīts fails un uzticamo atslēgu kopa.'),
        VERIFY,
        verified(locale),
        0,
      ),
    invalid: () =>
      run(
        x('verify: receipt not valid', 'verify: квитанция недействительна', 'verify: kvīts nav derīga'),
        x('Met when the file was changed or damaged after signing.', 'Встречается, когда файл изменён или повреждён после подписи.', 'Sastopams, kad fails pēc parakstīšanas ir mainīts vai bojāts.'),
        VERIFY,
        [
          warn(x('Receipt not valid: the content does not match the signature.', 'Квитанция недействительна: содержимое не совпадает с подписью.', 'Kvīts nav derīga: saturs neatbilst parakstam.')),
          '',
          ...cols(
            [
              [t.receipt, IDS.receipt],
              [t.issuer, ISSUER],
              [t.key, IDS.key],
              [d.axes.signature, x('does not match the content (signature_mismatch)', 'не совпадает с содержимым (signature_mismatch)', 'neatbilst saturam (signature_mismatch)')],
              [t.effect, x('not shown: a modified receipt proves nothing', 'не показан: изменённая квитанция ничего не доказывает', 'nav rādīta: mainīta kvīts neko nepierāda')],
              offline,
            ],
            [3],
          ),
          '',
          x('Digest in the signature:', 'Дайджест в подписи:', 'Jaucējkods parakstā:'),
          `  sha256:959f1761c9a146e208099cb8aa9c3606680d848584e601eac4e0487013f87183`,
          x('Digest of the file:', 'Дайджест файла:', 'Faila jaucējkods:'),
          `  sha256:e6c68aeed40d04c695650c291618471644ae25ac22492c02d1934d5eadf5a68f`,
          '',
          x('The file was modified or damaged after signing. Do not rely on it.', 'Файл изменён или повреждён после подписи. Не полагайтесь на него.', 'Fails pēc parakstīšanas ir mainīts vai bojāts. Nepaļaujieties uz to.'),
          x('Export the receipt again from your PactLatch account.', 'Выгрузите квитанцию заново из кабинета PactLatch.', 'Eksportējiet kvīti vēlreiz no PactLatch kabineta.'),
        ],
        3,
      ),
    'unknown-issuer': () =>
      run(
        x('verify: issuer not trusted', 'verify: эмитент не в доверенном наборе', 'verify: emitents nav uzticams'),
        x('Met when the key of the issuer is not among the keys the reader trusts.', 'Встречается, когда ключа эмитента нет среди ключей, которым доверяет проверяющий.', 'Sastopams, kad emitenta atslēgas nav starp atslēgām, kurām pārbaudītājs uzticas.'),
        VERIFY,
        [
          warn(x('Not enough data: the issuer key is not in your trust set.', 'Недостаточно данных: ключа эмитента нет в вашем доверенном наборе.', 'Nepietiek datu: emitenta atslēgas nav jūsu uzticamības kopā.')),
          '',
          ...cols(
            [
              [t.receipt, IDS.receipt],
              [t.issuer, x(`${ISSUER}, as the receipt says`, `${ISSUER}, по словам самой квитанции`, `${ISSUER}, kā teikts pašā kvītī`)],
              [t.key, x(`${IDS.key}, came inside the receipt`, `${IDS.key}, пришёл вместе с квитанцией`, `${IDS.key}, atnāca kopā ar kvīti`)],
              [t.trust, x('./trust.json, 2 keys, this key is not among them', './trust.json, 2 ключа, этого ключа среди них нет', './trust.json, 2 atslēgas, šīs atslēgas starp tām nav')],
              [d.axes.signature, x('not judged (issuer_untrusted)', 'не оценена (issuer_untrusted)', 'nav vērtēts (issuer_untrusted)')],
              [t.effect, x('not judged', 'не оценён', 'nav vērtēta')],
              offline,
            ],
            [4],
          ),
          '',
          x('A key that arrives with a receipt is not trusted on its own.', 'Ключ, пришедший вместе с квитанцией, сам по себе не считается доверенным.', 'Atslēga, kas atnāk kopā ar kvīti, pati par sevi nav uzticama.'),
          x('Get the issuer key from a source you trust and add it to ./trust.json.', 'Получите ключ из источника, которому доверяете, и добавьте в ./trust.json.', 'Iegūstiet atslēgu no avota, kuram uzticaties, un pievienojiet ./trust.json.'),
        ],
        4,
      ),
    'archived-key': () =>
      run(
        x('verify: archived key', 'verify: архивный ключ', 'verify: arhivēta atslēga'),
        x('Met for an older receipt signed with a key that has since been rotated.', 'Встречается для старой квитанции, подписанной ключом, который с тех пор заменён.', 'Sastopams vecākai kvītij, kas parakstīta ar atslēgu, kura kopš tā laika ir nomainīta.'),
        VERIFY,
        [
          x('Receipt verified with an archived key from your trust set.', 'Квитанция проверена архивным ключом из вашего доверенного набора.', 'Kvīts pārbaudīta ar arhivētu atslēgu no jūsu uzticamības kopas.'),
          '',
          ...cols([
            [t.receipt, 'rcp_1a6r3h8w'],
            [t.issuer, ISSUER],
            [t.issued, x('14 Aug 2026, 10:05 EEST', '14 августа 2026, 10:05 EEST', '2026. gada 14. augustā, 10:05 EEST')],
            [d.axes.action, plain(d.action.committed)],
            [d.axes.check, plain(d.check.match)],
            [d.axes.signature, plain(d.signature.signed)],
            [t.key, 'kid_2026_05'],
            [x('Key state', 'Состояние ключа', 'Atslēgas stāvoklis'), x('archived, was in force when the receipt was signed', 'в архиве, действовал в момент подписи квитанции', 'arhivēta, bija spēkā kvīts parakstīšanas brīdī')],
            offline,
          ]),
          '',
          x('An archived key verifies old receipts only. It signs nothing new.', 'Архивный ключ проверяет только старые квитанции. Новых он не подписывает.', 'Arhivēta atslēga pārbauda tikai vecas kvītis. Jaunas tā neparaksta.'),
        ],
        0,
      ),
    'legacy-unsigned': () =>
      run(
        x('verify: imported, never signed', 'verify: импортирована, без подписи', 'verify: importēta, bez paraksta'),
        x('Met for a result imported from an earlier system.', 'Встречается для результата, импортированного из прежней системы.', 'Sastopams rezultātam, kas importēts no iepriekšējās sistēmas.'),
        'pactlatch verify --receipt legacy-20418.json --trust trust.json',
        [
          warn(x('Not verified: this is an imported result that was never signed.', 'Не проверено: это импортированный результат, он никогда не подписывался.', 'Nav pārbaudīts: šis ir importēts rezultāts, kas nekad nav parakstīts.')),
          '',
          ...cols(
            [
              [x('Record', 'Запись', 'Ieraksts'), 'aa13-order-20418'],
              [t.operation, IDS.legacyOperation],
              [x('Imported', 'Импортирована', 'Importēts'), when(locale).registered],
              [d.axes.signature, plain(d.signature.legacy)],
              [x('Source', 'Источник', 'Avots'), x('the log of the earlier system, as it was written', 'журнал прежней системы, как он был записан', 'iepriekšējās sistēmas žurnāls, kā tas bija ierakstīts')],
              offline,
            ],
            [3],
          ),
          '',
          x('PactLatch does not sign it afterwards. Treat it as a historical note.', 'PactLatch не подписывает её задним числом. Это историческая запись.', 'PactLatch to vēlāk neparaksta. Tas ir vēsturisks ieraksts.'),
        ],
        4,
      ),
  };
  return states[state]?.();
};

const exported: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const file = './receipt.redacted.json';
  const other = 'op_5t2n8r4e';
  const hidden = hiddenFields(locale);
  const states: Record<string, () => AppSpec> = {
    ok: () =>
      run(
        x('export: redacted file written', 'export: маскированный файл записан', 'export: maskēts fails ierakstīts'),
        x('Run to hand an operation to someone who must not see everything.', 'Запускается, чтобы передать операцию тому, кто не должен видеть всё.', 'Palaiž, lai nodotu operāciju kādam, kam nav jāredz viss.'),
        `pactlatch export --operation ${IDS.operation} --redact`,
        [
          x('Redacted export written.', 'Маскированная выгрузка записана.', 'Maskēts eksports ierakstīts.'),
          '',
          ...cols([
            [x('File', 'Файл', 'Fails'), file],
            [t.operation, IDS.operation],
            [t.receipt, IDS.receipt],
            [d.axes.signature, plain(d.signature.masked)],
            [x('Hidden', 'Скрыто', 'Paslēpts'), `${hidden.length}: ${hidden.join(', ')}`],
            [x('Kept', 'Оставлено', 'Atstāts'), x('the four states, times, issuer, key', 'четыре состояния, время, эмитент, ключ', 'četri stāvokļi, laiki, emitents, atslēga')],
          ]),
          '',
          x('The original stays signed and unchanged in PactLatch.', 'Оригинал остаётся подписанным и неизменным в PactLatch.', 'Oriģināls paliek parakstīts un nemainīts sistēmā PactLatch.'),
          x('Verify the file offline:', 'Проверьте файл без сети:', 'Pārbaudiet failu bez tīkla:'),
          `  pactlatch verify --receipt ${file} --trust trust.json`,
        ],
        0,
      ),
    'not-found': () =>
      run(
        x('export: not found', 'export: не найдено', 'export: nav atrasts'),
        x('Met for an identifier that does not exist or belongs to another scope.', 'Встречается для идентификатора, которого нет или который относится к чужой области.', 'Sastopams identifikatoram, kura nav vai kurš pieder citam tvērumam.'),
        `pactlatch export --operation ${other} --redact`,
        [
          warn(x('Not found, or outside your scope. Nothing more is said.', 'Не найдено либо вне вашей области доступа. Больше ничего не сообщается.', 'Nav atrasts vai ir ārpus jūsu piekļuves. Vairāk nekas netiek teikts.')),
          '',
          ...cols([
            [t.operation, other],
            [t.code, 'not_found_or_forbidden'],
            [x('Written', 'Записано', 'Ierakstīts'), t.nothing],
          ]),
          '',
          x('The message is the same in both cases, so it reveals nothing.', 'Сообщение одинаково в обоих случаях и ничего не раскрывает.', 'Ziņojums abos gadījumos ir vienāds un neko neatklāj.'),
          x('Check the ID and the organization you are signed in to:', 'Проверьте ID и организацию, в которую вы вошли:', 'Pārbaudiet ID un organizāciju, kurā notikusi pierakstīšanās:'),
          '  pactlatch whoami',
        ],
        3,
      ),
  };
  return states[state]?.();
};

const migrate: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const w = {
    subjects: x('Subjects', 'Субъекты', 'Subjekti'),
    grants: x('Grants', 'Поручения', 'Pilnvarojumi'),
    receipts: x('Receipts', 'Квитанции', 'Kvītis'),
    outbox: x('Outbox', 'Очередь отправки', 'Izsūtne'),
    ambiguous: x('Ambiguous keys', 'Неоднозначные ключи', 'Neviennozīmīgas atslēgas'),
    plan: x('Plan', 'План', 'Plāns'),
    equal: x('equal', 'равно', 'vienādi'),
    earlier: x('done earlier, skipped', 'выполнен раньше, пропущен', 'izpildīts agrāk, izlaists'),
    changed: x('Changed', 'Изменено', 'Mainīts'),
  };
  const states: Record<string, () => AppSpec> = {
    inspect: () =>
      run(
        x('migrate inspect: report', 'migrate inspect: отчёт', 'migrate inspect: pārskats'),
        x('The first of four steps when moving from an earlier installation.', 'Первый из четырёх шагов при переезде с прежней установки.', 'Pirmais no četriem soļiem, pārejot no iepriekšējās instalācijas.'),
        'pactlatch migrate inspect',
        [
          x('Inspection finished. Nothing was changed.', 'Осмотр завершён. Ничего не изменено.', 'Apskate pabeigta. Nekas nav mainīts.'),
          '',
          ...cols([
            [x('Source', 'Источник', 'Avots'), x('prototype aa13, schema 7', 'прототип aa13, схема 7', 'prototips aa13, shēma 7')],
            [x('Target', 'Цель', 'Mērķis'), x('pactlatch 2.1.0, schema 42, environment: test', 'pactlatch 2.1.0, схема 42, среда: тестовая', 'pactlatch 2.1.0, shēma 42, vide: testa')],
            [w.subjects, '128'],
            [w.receipts, x('412, all unsigned in the source', '412, в источнике все без подписи', '412, avotā visas bez paraksta')],
            [w.outbox, x('9 undelivered events', '9 недоставленных событий', '9 nepiegādāti notikumi')],
            [w.ambiguous, '3'],
            [t.report, './migrate/inspect.json'],
          ]),
          '',
          t.next,
          '  pactlatch migrate plan',
        ],
        0,
      ),
    plan: () =>
      run(
        x('migrate plan: steps and checkpoints', 'migrate plan: шаги и контрольные точки', 'migrate plan: soļi un kontrolpunkti'),
        x('Run after the inspection, before anything is changed.', 'Запускается после осмотра, до любых изменений.', 'Palaiž pēc apskates, pirms kaut kas tiek mainīts.'),
        'pactlatch migrate plan',
        [
          x('Plan written: 4 steps, 4 checkpoints. Nothing was changed.', 'План записан: 4 шага, 4 контрольные точки. Ничего не изменено.', 'Plāns ierakstīts: 4 soļi, 4 kontrolpunkti. Nekas nav mainīts.'),
          '',
          ...cols([
            ['1  subjects', 'cp_subjects', x('128 subjects', '128 субъектов', '128 subjekti')],
            ['2  grants', 'cp_grants', x('scopes mapped to rights', 'scope сопоставлены с правами', 'tvērumi sasaistīti ar tiesībām')],
            ['3  receipts', 'cp_receipts', x('412 imported as legacy_unsigned', '412 импортируются как legacy_unsigned', '412 importē kā legacy_unsigned')],
            ['4  outbox', 'cp_outbox', x('9 events, delivery resumes after verify', '9 событий, доставка продолжится после verify', '9 notikumi, piegāde turpinās pēc verify')],
          ]),
          '',
          ...cols([
            [w.plan, './migrate/plan.json'],
            [t.environment, x('test', 'тестовая', 'testa')],
            [w.ambiguous, x('3: decided in plan.json before apply, or set aside', '3: решаются в plan.json до apply, иначе карантин', '3: lēmums failā plan.json, citādi karantīna')],
            [x('Old receipts', 'Старые квитанции', 'Vecās kvītis'), x('never signed afterwards', 'задним числом не подписываются', 'vēlāk netiek parakstītas')],
          ]),
          '',
          t.next,
          `  ${PLAN}`,
        ],
        0,
      ),
    apply: () =>
      run(
        x('migrate apply: progress', 'migrate apply: ход выполнения', 'migrate apply: norise'),
        x('Met when a run that was interrupted is started again.', 'Встречается, когда прерванный запуск начинают снова.', 'Sastopams, kad pārtrauktu palaišanu sāk no jauna.'),
        PLAN,
        [
          x('Resumed from checkpoint cp_grants. Steps 1 and 2 were not run again.', 'Продолжено с точки cp_grants. Шаги 1 и 2 повторно не выполнялись.', 'Turpināts no kontrolpunkta cp_grants. 1. un 2. solis nav atkārtots.'),
          '',
          ...cols([
            ['1  subjects', 'cp_subjects', w.earlier],
            ['2  grants', 'cp_grants', w.earlier],
            ['3  receipts', 'cp_receipts', x('done, 412 of 412', 'выполнен, 412 из 412', 'izpildīts, 412 no 412')],
            ['4  outbox', 'cp_outbox', x('done, 9 of 9', 'выполнен, 9 из 9', 'izpildīts, 9 no 9')],
          ]),
          '',
          x('Ambiguous keys: 3, handled as decided in plan.json.', 'Неоднозначные ключи: 3, обработаны, как решено в plan.json.', 'Neviennozīmīgas atslēgas: 3, apstrādātas, kā izlemts failā plan.json.'),
          x('A repeated run is safe: a finished checkpoint is never applied twice.', 'Повторный запуск безопасен: пройденная точка не применяется дважды.', 'Atkārtota palaišana ir droša: pabeigtu kontrolpunktu nepiemēro divreiz.'),
          '',
          t.next,
          '  pactlatch migrate verify',
        ],
        0,
      ),
    verified: () =>
      run(
        x('migrate verify: parity verified', 'migrate verify: паритет проверен', 'migrate verify: paritāte pārbaudīta'),
        x('Run after apply, before the old installation is switched off.', 'Запускается после apply, до отключения прежней установки.', 'Palaiž pēc apply, pirms tiek izslēgta iepriekšējā instalācija.'),
        'pactlatch migrate verify',
        [
          x('Parity verified: source and target hold the same records.', 'Паритет проверен: в источнике и в цели одни и те же записи.', 'Paritāte pārbaudīta: avotā un mērķī ir tie paši ieraksti.'),
          '',
          ...cols([
            [w.subjects, '128 / 128', w.equal],
            [w.grants, '57 / 57', w.equal],
            [w.receipts, '412 / 412', w.equal],
            [w.outbox, '9 / 9', w.equal],
          ]),
          '',
          ...cols([
            [d.axes.signature, plain(d.signature.legacy)],
            [t.report, './migrate/verify.json'],
          ]),
          '',
          x('Delivery of the 9 waiting events resumes. No order is run again.', 'Доставка 9 ожидающих событий возобновляется. Ни один заказ не повторяется.', '9 gaidošo notikumu piegāde atsākas. Neviens pasūtījums netiek atkārtots.'),
        ],
        0,
      ),
    'wrong-environment': () =>
      run(
        x('migrate apply: wrong environment', 'migrate apply: не та среда', 'migrate apply: nepareiza vide'),
        x('Met when a plan made for the test environment is applied on a live server.', 'Встречается, когда план для тестовой среды применяют на сервере рабочей среды.', 'Sastopams, kad testa videi sastādītu plānu piemēro darba vides serverī.'),
        PLAN,
        [
          warn(x('Refused: the plan was made for another environment.', 'Отказ: план составлен для другой среды.', 'Atteikts: plāns sastādīts citai videi.')),
          '',
          ...cols(
            [
              [w.plan, x('environment: test', 'среда: тестовая', 'vide: testa')],
              [x('This server', 'Этот сервер', 'Šis serveris'), x('environment: live', 'среда: рабочая', 'vide: darba')],
              [t.code, 'environment_mismatch'],
              [w.changed, t.nothing],
            ],
            [1],
          ),
          '',
          x('Make a plan on this server, or apply this one in the test environment.', 'Составьте план на этом сервере или примените этот в тестовой среде.', 'Sastādiet plānu šajā serverī vai piemērojiet šo testa vidē.'),
        ],
        3,
      ),
    quarantined: () =>
      run(
        x('migrate apply: records set aside', 'migrate apply: записи в карантине', 'migrate apply: ieraksti karantīnā'),
        x('Met when some records cannot be matched without guessing.', 'Встречается, когда часть записей нельзя сопоставить без догадок.', 'Sastopams, kad daļu ierakstu nevar sasaistīt bez minēšanas.'),
        PLAN,
        [
          warn(x('Applied with 5 records set aside. They were not imported.', 'Применено, 5 записей отложены в карантин. Они не импортированы.', 'Piemērots, 5 ieraksti nolikti karantīnā. Tie nav importēti.')),
          '',
          ...cols(
            [
              [x('Unmatched subjects', 'Несопоставленные субъекты', 'Nesasaistīti subjekti'), '2', x('no owner found in the target', 'в цели не найден владелец', 'mērķī nav atrasts īpašnieks')],
              [w.ambiguous, '3', x('one key, two different meanings', 'один ключ, два разных смысла', 'viena atslēga, divas dažādas nozīmes')],
            ],
            [0, 1],
          ),
          '',
          ...cols([
            [x('Imported', 'Импортировано', 'Importēts'), x('126 subjects, 409 receipts', '126 субъектов, 409 квитанций', '126 subjekti, 409 kvītis')],
            [t.report, './migrate/quarantine.json'],
          ]),
          '',
          x('Nothing was guessed and nothing was merged.', 'Ничего не угадывалось и ничего не объединялось.', 'Nekas netika minēts un nekas netika apvienots.'),
          x('Resolve each record in the report, then run apply again.', 'Разберите каждую запись из отчёта и запустите apply снова.', 'Atrisiniet katru ierakstu pārskatā un palaidiet apply vēlreiz.'),
        ],
        3,
      ),
  };
  return states[state]?.();
};

const common: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const run = cli(locale);
  const rule = x('Rule', 'Правило', 'Noteikums');
  const states: Record<string, () => AppSpec> = {
    help: () =>
      run(
        x('Help for a command', 'Справка по команде', 'Komandas palīdzība'),
        x('Printed by any command that is given --help.', 'Печатает любая команда, которой передан --help.', 'Izdrukā jebkura komanda, kurai dots --help.'),
        'pactlatch verify --help',
        [
          x('Verify a receipt or a dispute packet without the network.', 'Проверить квитанцию или досье спора без сети.', 'Pārbaudīt kvīti vai strīda paketi bez tīkla.'),
          '',
          x('Usage:', 'Использование:', 'Lietojums:'),
          '  pactlatch verify --receipt <file> --trust <file> [--json] [--no-color]',
          '  pactlatch verify --packet <file> --trust <file> [--json] [--no-color]',
          '',
          x('Options:', 'Параметры:', 'Opcijas:'),
          ...cols([
            ['  --receipt <file>', x('the receipt to verify', 'проверяемая квитанция', 'pārbaudāmā kvīts')],
            ['  --packet <file>', x('the dispute packet to verify, a .zip file', 'проверяемое досье спора, файл .zip', 'pārbaudāmā strīda pakete, .zip fails')],
            ['  --trust <file>', x('the keys you trust, chosen by you', 'ключи, которым доверяете вы', 'atslēgas, kurām uzticaties jūs')],
            ['  --json', x('one JSON object, for CI', 'один объект JSON, для CI', 'viens JSON objekts, CI vajadzībām')],
            ['  --no-color', x('no color: the words carry the state', 'без цвета: состояние передают слова', 'bez krāsas: stāvokli pasaka vārdi')],
          ]),
          '',
          x('Exit codes:', 'Коды выхода:', 'Izejas kodi:'),
          ...cols([0, 2, 3, 4, 5].map((exit) => [`  ${exit}`, t.means[exit]])),
        ],
        0,
      ),
    json: () =>
      run(
        x('JSON output for CI', 'Вывод JSON для CI', 'JSON izvade CI vajadzībām'),
        x('Printed by any command that is given --json, for a script to read.', 'Печатает любая команда, которой передан --json, чтобы вывод читал скрипт.', 'Izdrukā jebkura komanda, kurai dots --json, lai izvadi lasītu skripts.'),
        `${VERIFY} --json`,
        json({
          schema: 'pactlatch.verify/1',
          receipt: IDS.receipt,
          operation: IDS.operation,
          issuer: ISSUER,
          issued_at: ISSUED,
          environment: 'test',
          action: d.action.committed.code,
          ticket: d.stages.issued.code,
          fact_check: d.check.match.code,
          signature: d.signature.signed.code,
          key_id: IDS.key,
          fresh_until: '2027-01-05T12:10:00Z',
          network_used: false,
          exit: 0,
        }),
        0,
        [[rule, x('Keys and codes are the same in every language. Only sentences are translated.', 'Ключи и коды одинаковы на всех языках. Переводятся только предложения.', 'Atslēgas un kodi visās valodās ir vienādi. Tulkoti tiek tikai teikumi.')]],
      ),
    'no-color': () =>
      run(
        x('Output without color', 'Вывод без цвета', 'Izvade bez krāsas'),
        x('Printed with --no-color, or when the output is not a terminal.', 'Печатается с --no-color либо когда вывод идёт не в терминал.', 'Izdrukā ar --no-color vai tad, kad izvade nav terminālis.'),
        `${VERIFY} --no-color`,
        verified(locale),
        0,
        [[rule, x('Every state is a word followed by its code. Color only repeats it.', 'Каждое состояние — слово, за которым идёт его код. Цвет его только повторяет.', 'Katrs stāvoklis ir vārds, kam seko tā kods. Krāsa to tikai atkārto.')]],
      ),
    narrow: () =>
      run(
        x('Output at 80 columns', 'Вывод в 80 колонок', 'Izvade 80 kolonnās'),
        x('Printed in a terminal of 80 columns for an operation whose identifier is 128 characters long, the longest allowed.', 'Печатается в терминале шириной 80 колонок для операции с идентификатором из 128 символов, самым длинным из допустимых.', 'Izdrukā 80 kolonnu terminālī operācijai, kuras identifikators ir 128 rakstzīmes garš, garākais atļautais.'),
        VERIFY,
        verified(locale, LONG_ID),
        0,
        [[rule, x('A long identifier takes a line of its own. The terminal wraps it; the tool neither cuts it nor adds a break.', 'Длинный идентификатор занимает отдельную строку. Терминал переносит его сам; программа его не обрезает и не вставляет разрыв.', 'Garš identifikators aizņem atsevišķu rindu. Terminālis to pārnes pats; rīks to neapgriež un nepievieno pārtraukumu.')]],
      ),
    'operation-status': () =>
      run(
        x('operation status: one operation, four facts', 'operation status: одна операция, четыре факта', 'operation status: viena operācija, četri fakti'),
        x('Run to read where one operation stands without opening the account.', 'Запускается, чтобы узнать состояние одной операции, не открывая кабинет.', 'Palaiž, lai uzzinātu vienas operācijas stāvokli, neatverot kabinetu.'),
        `pactlatch operation status ${IDS.operation}`,
        [
          x('Read from PactLatch. Nothing was sent to the service.', 'Прочитано из PactLatch. Сервису ничего не отправлено.', 'Nolasīts no PactLatch. Pakalpojumam nekas nav nosūtīts.'),
          '',
          ...cols([
            [t.operation, IDS.operation],
            [t.effect, `${d.what}, ${d.recipient.domain}, ${d.now}`],
            [d.axes.action, plain(d.action.committed)],
            [d.stages.ticket, plain(d.stages.issued)],
            [d.axes.check, plain(d.check.match)],
            [d.axes.delivery, plain(d.delivery.retry_wait)],
            [d.axes.group, `${IDS.group}, ${plain(d.group.completed)}`],
            [t.environment, x('test', 'тестовая', 'testa')],
            [t.receipt, IDS.receipt],
          ]),
          '',
          x('The booking stands. The receipt was sent and is not acknowledged yet.', 'Бронь оформлена. Квитанция отправлена, о её получении ещё не сообщено.', 'Rezervācija ir spēkā. Kvīts ir nosūtīta, par tās saņemšanu vēl nav ziņots.'),
          x('Reading the status sends nothing and never books again.', 'Чтение статуса ничего не отправляет и никогда не бронирует заново.', 'Statusa nolasīšana neko nesūta un nekad nerezervē vēlreiz.'),
        ],
        0,
        [[rule, x('The action, the fact check, the delivery and the group are printed apart, each as a word followed by its code.', 'Действие, проверка фактов, доставка и группа печатаются раздельно, каждое словом, за которым идёт его код.', 'Darbība, faktu pārbaude, piegāde un grupa tiek drukātas atsevišķi, katra kā vārds, kam seko tā kods.')]],
      ),
  };
  return states[state]?.();
};

// The same share of confirmations as on the screen and in the email, in the same words and at the same moment. A stored notice is never called a revocation.
const revoke: AppBuild = (state, locale) => {
  const x = say3(locale);
  const d = deal(locale);
  const t = words(locale);
  const k = revocationWords(locale);
  const run = cli(locale);
  const command = `pactlatch revocation status ${REVOCATION}`;
  const head = cols([
    [x('Revocation', 'Отзыв', 'Atsaukšana'), REVOCATION],
    [x('Agent', 'Агент', 'Aģents'), `${agent.name}, ${agent.id}`],
    [x('Asked', 'Запрошен', 'Pieprasīta'), k.at],
    ['PactLatch', x(`refuses new actions of ${agent.name} since 12:00 EET`, `отклоняет новые действия ${agent.name} с 12:00 EET`, `noraida jaunas ${agent.name} darbības kopš 12:00 EET`)],
  ]);
  // What one site did: the word of the email, the moment, then the code a script reads.
  const site = (of: { code: string; text: string }, time?: string) => `${of.text}${time ? `, ${time} EET` : ''} (${of.code})`;
  // What had left before the revocation, and the airline, which holds a grant and no account and so has nothing to confirm.
  const before = x('Sent before 12:00 EET', 'Отправлено до 12:00 EET', 'Nosūtīts pirms 12:00 EET');
  const air = x(`${airline.name}: its grant has ended. No account there, nothing to confirm.`, `${airline.name}: поручение прекращено. Аккаунта нет, подтверждать нечего.`, `${airline.name}: pilnvarojums beidzies. Konta nav, nav ko apstiprināt.`);
  const states: Record<string, () => AppSpec> = {
    'one-of-three': () =>
      run(
        x('Revocation: confirmed at 1 of 3 sites', 'Отзыв: подтверждено на 1 из 3 сайтов', 'Atsaukšana: apstiprināts 1 no 3 vietnēm'),
        x('Run after a revocation to see what each site has done with it.', 'Запускается после отзыва, чтобы увидеть, что с ним сделал каждый сайт.', 'Palaiž pēc atsaukšanas, lai redzētu, ko ar to izdarījusi katra vietne.'),
        command,
        [
          warn(`${k.share(1)}.`),
          '',
          ...head,
          '',
          ...cols(
            [
              [SITES.forum.name, site(k.verified, '12:01')],
              [SITES.hotel.name, site(k.stored, '12:00')],
              [SITES.shop.name, site(k.unreachable)],
            ],
            [1, 2],
          ),
          warn(x('The last two are overdue since 12:00:30 EET.', 'Два последних просрочены с 12:00:30 EET.', 'Pēdējās divas kavējas kopš 12:00:30 EET.')),
          '',
          `${before}: ${k.hold}.`,
          warn(`  ${plain(d.action.indeterminate)}`),
          air,
          '',
          x(`${agent.name} is not revoked everywhere yet. A stored notice is not a confirmation.`, `${agent.name} ещё не отозван везде. Сохранённое уведомление — это не подтверждение.`, `${agent.name} vēl nav atsaukts visur. Saglabāts paziņojums nav apstiprinājums.`),
          x('The check repeats by itself. Read the status again:', 'Проверка повторяется сама. Перечитать статус:', 'Pārbaude atkārtojas pati. Nolasīt statusu vēlreiz:'),
          `  ${command}`,
        ],
        4,
      ),
    'all-verified': () =>
      run(
        x('Revocation: confirmed at 3 of 3 sites', 'Отзыв: подтверждено на 3 из 3 сайтов', 'Atsaukšana: apstiprināts 3 no 3 vietnēm'),
        x('Met when every site has been checked after the revocation.', 'Встречается, когда после отзыва проверен каждый сайт.', 'Sastopams, kad pēc atsaukšanas ir pārbaudīta katra vietne.'),
        command,
        [
          `${k.share(3)}.`,
          '',
          ...head,
          '',
          ...cols([
            [SITES.forum.name, site(k.verified, '12:01')],
            [SITES.hotel.name, site(k.verified, '12:06')],
            [SITES.shop.name, site(k.verified, '12:14')],
          ]),
          '',
          `${before}: ${k.hold}.`,
          x('  It was not carried out.', '  Он не выполнен.', '  Tas netika izpildīts.'),
          air,
          '',
          x(`${agent.name} has no access at any of the three sites.`, `У ${agent.name} нет доступа ни на одном из трёх сайтов.`, `${agent.name} nav piekļuves nevienā no trim vietnēm.`),
          x('The history of each connection is kept.', 'История каждого подключения сохранена.', 'Katra savienojuma vēsture ir saglabāta.'),
        ],
        0,
      ),
    json: () =>
      run(
        x('Revocation status as JSON', 'Статус отзыва в JSON', 'Atsaukšanas statuss JSON formā'),
        x('Printed with --json, for a script that waits for the revocation.', 'Печатается с --json для скрипта, который ждёт завершения отзыва.', 'Izdrukā ar --json skriptam, kas gaida atsaukšanas pabeigšanu.'),
        `${command} --json`,
        json({
          schema: 'pactlatch.revocation/1',
          revocation: REVOCATION,
          agent: agent.id,
          requested_at: '2026-12-30T10:00:00Z',
          confirmed: 1,
          total: 3,
          complete: false,
          sites: [
            { site: SITES.forum.domain, state: k.verified.code, stored_at: '2026-12-30T10:00:00Z', checked_at: '2026-12-30T10:01:00Z', overdue_since: null },
            { site: SITES.hotel.domain, state: k.stored.code, stored_at: '2026-12-30T10:00:00Z', checked_at: null, overdue_since: '2026-12-30T10:00:30Z' },
            { site: SITES.shop.domain, state: k.unreachable.code, stored_at: null, checked_at: null, overdue_since: '2026-12-30T10:00:30Z' },
          ],
          in_flight: [{ operation: OPS_IDS.hotel, site: SITES.hotel.domain, state: d.action.indeterminate.code }],
          exit: 4,
        }),
        4,
        [
          [t.code, [code(k.verified.code), code(k.stored.code), code(k.unreachable.code)]],
          [
            x('Rule', 'Правило', 'Noteikums'),
            x(
              'checked_at is set only by a separate check, so a stored notice has null there. in_flight lists what was sent before the revocation and has no outcome yet.',
              'checked_at ставит только отдельная проверка, поэтому у сохранённого уведомления там null. in_flight — то, что отправлено до отзыва и пока без исхода.',
              'checked_at iestata tikai atsevišķa pārbaude, tāpēc saglabātam paziņojumam tur ir null. in_flight ir tas, kas nosūtīts pirms atsaukšanas un kam vēl nav iznākuma.',
            ),
          ],
        ],
      ),
  };
  return states[state]?.();
};

export const d08b: Record<string, Entry> = {
  'D08-PRINT': { build: print, frame: 'channel', channel: 'print', base: 'effect' },
  'D08-AGENT-MSG': { build: message, frame: 'channel', channel: 'agent', base: 'needs-decision' },
  'D08-AGENT-IDENTITY': { build: identity, frame: 'channel', channel: 'agent', base: 'needs-owner' },
  'D08-CLI-INIT': { build: init, frame: 'channel', channel: 'cli', base: 'ok' },
  'D08-CLI-DOCTOR': { build: doctor, frame: 'channel', channel: 'cli', base: 'ok' },
  'D08-CLI-DEMO': { build: demo, frame: 'channel', channel: 'cli', base: 'expected-review' },
  'D08-CLI-CONNECTOR': { build: connector, frame: 'channel', channel: 'cli', base: 'init-ok' },
  'D08-CLI-VERIFY': { build: verify, frame: 'channel', channel: 'cli', base: 'valid' },
  'D08-CLI-EXPORT': { build: exported, frame: 'channel', channel: 'cli', base: 'ok' },
  'D08-CLI-MIGRATE': { build: migrate, frame: 'channel', channel: 'cli', base: 'inspect' },
  'D08-CLI-COMMON': { build: common, frame: 'channel', channel: 'cli', base: 'help' },
  'D08-CLI-REVOKE': { build: revoke, frame: 'channel', channel: 'cli', base: 'one-of-three' },
};
