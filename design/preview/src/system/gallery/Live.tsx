// The specimens that have to be used to be judged: fields that validate, a table that sorts and opens, a dialog that
// takes and returns focus, tabs. Each is an island on the components page.
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import {
  Button,
  Checkbox,
  Dialog,
  DialogTrigger,
  FieldError,
  Heading,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Modal,
  ModalOverlay,
  Popover,
  Radio,
  RadioGroup,
  Select,
  SelectValue,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  TextField,
} from 'react-aria-components';
import { copy, say } from '../shared/copy';
import { SITES, SITE_IDS, agent, type Locale, type SiteId } from '../shared/fixture';
import { words } from './words';

type Tone = 'held' | 'lit' | 'open' | 'over' | 'alert';
const Icon = ({ name }: { name: string }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <use href={`#i-${name}`} />
  </svg>
);
const Status = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className="status" data-tone={tone}>
    <svg className="status__ring" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" />
      <circle className="status__dot" cx="7" cy="7" r="2" />
    </svg>
    {children}
  </span>
);
const Box = ({ mixed = false }: { mixed?: boolean }) => (
  <span className="check__box">
    <Icon name={mixed ? 'minus' : 'check'} />
  </span>
);

export function LiveFields({ locale }: { locale: Locale }) {
  const w = words[locale];
  const [name, setName] = useState('');
  const [left, setLeft] = useState(false);
  const invalid = left && !name.trim();
  return (
    <div className="pairs">
      <TextField className="field" value={name} onChange={setName} onBlur={() => setLeft(true)} isInvalid={invalid}>
        <Label className="field__label">{w.name.label}</Label>
        <Input className="input" autoComplete="off" />
        {invalid ? (
          <FieldError className="field__error">
            <Icon name="alert" />
            {w.name.error}
          </FieldError>
        ) : (
          <Text slot="description" className="field__hint">
            {w.name.hint}
          </Text>
        )}
      </TextField>
      <Select className="field" defaultSelectedKey="test">
        <Label className="field__label">{w.env.label}</Label>
        <Button className="input">
          <SelectValue className="input__value" />
          <Icon name="chevron" />
        </Button>
        <Popover className="popover">
          <ListBox className="listbox">
            {(['test', 'production'] as const).map((id) => (
              <ListBoxItem key={id} id={id} className="option" textValue={w.env[id]}>
                {w.env[id]}
                <Icon name="check" />
              </ListBoxItem>
            ))}
          </ListBox>
        </Popover>
      </Select>
    </div>
  );
}

export function LiveChoices({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words[locale];
  return (
    <div className="pairs">
      <div className="options" role="group" aria-label={c.grant.requested}>
        {SITES.forum.requested.map((right) => (
          <Checkbox key={right} className="check" defaultSelected={SITES.forum.granted.includes(right)}>
            <Box />
            {c.rights[right]}
          </Checkbox>
        ))}
      </div>
      <div className="options">
        <RadioGroup className="options" defaultValue="personal">
          <Label className="field__label">{w.ownerKind.label}</Label>
          {(['personal', 'org'] as const).map((id) => (
            <Radio key={id} className="radio" value={id}>
              <span className="radio__ring" />
              {w.ownerKind[id]}
            </Radio>
          ))}
        </RadioGroup>
        <Switch className="latch" defaultSelected>
          <span className="latch__track" />
          {say(c.access.of, { site: SITES.forum.name })}
        </Switch>
      </div>
    </div>
  );
}

type Column = 'service' | 'last';
export function LiveTable({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words[locale];
  const [sort, setSort] = useState<{ by: Column; down: boolean }>({ by: 'service', down: false });
  const [picked, setPicked] = useState<SiteId[]>([]);
  const [open, setOpen] = useState<SiteId | null>(null);
  // The fixture after one revocation: the forum applied it, the hotel stored the notice, the shop is offline.
  const state: Record<SiteId, [Tone, string]> = { forum: ['held', w.statuses.verified], hotel: ['open', w.statuses.stored], shop: ['open', w.statuses.offline] };
  const rows = SITE_IDS.map((id, n) => ({ id, n })).sort((a, b) => (sort.by === 'service' ? SITES[a.id].name.localeCompare(SITES[b.id].name, locale) : b.n - a.n) * (sort.down ? -1 : 1));
  const head = (by: Column, text: string) => (
    <th role="columnheader" scope="col" aria-sort={sort.by === by ? (sort.down ? 'descending' : 'ascending') : undefined}>
      <button type="button" className="table__sort" onClick={() => setSort({ by, down: sort.by === by && !sort.down })}>
        {text}
        <Icon name="sort" />
      </button>
    </th>
  );
  return (
    <>
      <table className="table table--stack" role="table">
        <caption>{w.table.caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <td role="cell" />
            {head('service', w.table.service)}
            <th role="columnheader" scope="col">
              {w.table.knownAs}
            </th>
            <th role="columnheader" scope="col">
              {c.fields.status}
            </th>
            {head('last', w.table.last)}
            <td role="cell" />
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(({ id, n }) => (
            <Fragment key={id}>
              <tr role="row" data-selected={picked.includes(id) || undefined}>
                <td role="cell">
                  <Checkbox className="check" aria-label={say(w.table.pick, { site: SITES[id].name })} isSelected={picked.includes(id)} onChange={(on) => setPicked(on ? [...picked, id] : picked.filter((x) => x !== id))}>
                    <Box />
                  </Checkbox>
                </td>
                <th role="rowheader" scope="row" data-label={w.table.service}>
                  {SITES[id].name}
                </th>
                <td role="cell" data-label={w.table.knownAs}>
                  <span className="code">{SITES[id].link}</span>
                </td>
                <td role="cell" data-label={c.fields.status}>
                  <Status tone={state[id][0]}>{state[id][1]}</Status>
                </td>
                <td role="cell" data-label={w.table.last}>
                  <span className="when">{w.table.times[n]}</span>
                </td>
                <td role="cell">
                  <button type="button" className="quiet" aria-expanded={open === id} aria-controls={`detail-${id}`} onClick={() => setOpen(open === id ? null : id)}>
                    {w.table.details}
                    <span className="visually-hidden">, {SITES[id].name}</span>
                  </button>
                </td>
              </tr>
              {open === id && (
                <tr role="row" className="table__detail" id={`detail-${id}`}>
                  <td role="cell" colSpan={6}>
                    <dl className="facts">
                      <div>
                        <dt>{c.fields.version}</dt>
                        <dd className="num">{agent.version}</dd>
                      </div>
                      <div>
                        <dt>{w.table.method}</dt>
                        <dd>{w.table.methodValue}</dd>
                      </div>
                      <div>
                        <dt>{w.table.next}</dt>
                        <dd>{w.table.nextValue}</dd>
                      </div>
                    </dl>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
      <p className="note" aria-live="polite">
        {picked.length ? say(w.table.picked, { n: String(picked.length) }) : ''}
      </p>
    </>
  );
}

export function LiveDialog({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words[locale];
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  // ?open=dialog shows the dialog at once, for the frames CI takes.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('open') === 'dialog') setOpen(true);
  }, []);
  return (
    <>
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <Button className="btn">{c.access.all}</Button>
        <ModalOverlay className="scrim">
          <Modal className="modal">
            <Dialog className="dialog" role="alertdialog">
              <Heading slot="title" level={2} className="dialog__title">
                {w.dialog.title}
              </Heading>
              <p>{w.dialog.text}</p>
              <ul className="conseq">
                {SITE_IDS.map((id) => (
                  <li key={id}>
                    <span>{SITES[id].name}</span>
                    <span className="note">{SITES[id].revoked === 'confirmed' ? w.dialog.now : w.dialog.later}</span>
                  </li>
                ))}
              </ul>
              <div className="dialog__acts">
                {/* The refusal takes the focus: a key pressed too early keeps access. */}
                <Button className="btn" slot="close" autoFocus>
                  {w.dialog.keep}
                </Button>
                <Button
                  className="btn btn--ink"
                  onPress={() => {
                    setOpen(false);
                    setDone(true);
                  }}
                >
                  {c.access.all}
                </Button>
              </div>
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
      <div className="toasts" role="status">
        {done && (
          <div className="toast">
            {w.dialog.done}
            <button type="button" className="quiet" onClick={() => setDone(false)}>
              {w.undo}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export function LiveTabs({ locale }: { locale: Locale }) {
  const c = copy(locale);
  const w = words[locale];
  return (
    <Tabs className="tabs">
      <TabList className="tabs__list" aria-label={c.fields.connections}>
        <Tab className="tab" id="agent">
          {w.console.byAgent}
        </Tab>
        <Tab className="tab" id="site">
          {w.console.bySite}
        </Tab>
      </TabList>
      <TabPanel className="tabs__panel" id="agent">
        <ul className="rights">
          {SITE_IDS.map((id) => (
            <li key={id}>
              <span>{SITES[id].name}</span>
              <span className="code">{SITES[id].link}</span>
            </li>
          ))}
        </ul>
      </TabPanel>
      <TabPanel className="tabs__panel" id="site">
        <ul className="rights">
          <li>
            <span>{agent.name}</span>
            <span className="code">{SITES.forum.link}</span>
          </li>
        </ul>
      </TabPanel>
    </Tabs>
  );
}

export function CopyButton({ locale, text }: { locale: Locale; text: string }) {
  const w = words[locale];
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="quiet" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined)}>
      <Icon name="copy" />
      <span aria-live="polite">{copied ? w.copied : w.copy}</span>
    </button>
  );
}
