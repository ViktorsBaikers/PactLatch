// Concept A's own wording: the agent's record as one paragraph.
// held: only the owner reads it. kept: the one name the site has for the agent. code: a machine identifier, never translated.
import { SITES, agent, owner, type Locale } from '../shared/fixture';

export type Part = string | { held: string; code?: true } | { kept: string };
const { forum, hotel, shop } = SITES;

export const record: Record<Locale, Part[]> = {
  en: [
    `${agent.name} is an agent published by ${agent.publisher}. It acts for `,
    { held: owner },
    ', runs on ',
    { held: 'a laptop and a server' },
    ' and carries the global identifier ',
    { held: agent.id, code: true },
    `. At ${forum.name} it is `,
    { kept: forum.link },
    ', a member who may read threads and write drafts. It also signs in to ',
    { held: `${hotel.name} and ${shop.name}` },
    '.',
  ],
  ru: [
    `${agent.name} — агент, опубликованный ${agent.publisher}. Он действует от имени `,
    { held: owner },
    ', работает на ',
    { held: 'ноутбуке и сервере' },
    ' и имеет глобальный идентификатор ',
    { held: agent.id, code: true },
    `. На ${forum.name} он известен как `,
    { kept: forum.link },
    ': участник, которому можно читать темы и писать черновики. Ещё он входит в ',
    { held: `${hotel.name} и ${shop.name}` },
    '.',
  ],
  lv: [
    `${agent.name} ir aģents, ko publicē ${agent.publisher}. Tas darbojas `,
    { held: owner },
    ' vārdā, strādā uz ',
    { held: 'klēpjdatora un servera' },
    ' un tam ir globālais identifikators ',
    { held: agent.id, code: true },
    `. Vietnē ${forum.name} tas ir `,
    { kept: forum.link },
    ', dalībnieks, kas drīkst lasīt tēmas un rakstīt melnrakstus. Tas pierakstās arī ',
    { held: `${hotel.name} un ${shop.name}` },
    '.',
  ],
};
