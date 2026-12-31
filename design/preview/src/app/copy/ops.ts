// The synthetic organization of the developer and operator screens (D05 and D06): its people, services, objects, moments and measures.
// Every name, identifier, date and number here is fictional. A number stands for a measure in a demonstration and is never a result of PactLatch.
import { say3, type Block, type Cell, type Tone } from '../../site/spec';
import { money, type Locale } from '../../system/shared/fixture';
import type { Frame } from '../spec';
import { IDS } from '../ids';
import { ORG, PEOPLE } from './common';

export { IDS, ORG };
// Who does what at Fernhill Labs, and who works for the managed cloud.
export const STAFF = {
  // The owner of the organization. PEOPLE.owner is the owner of Atlas and, once D04-INVITE is accepted, a developer here: see member.
  owner: PEOPLE.admin,
  admin: PEOPLE.curator,
  developer: 'Tomas Reiniks',
  operator: 'Elin Sato',
  auditor: 'Priya Nair',
  // The one member whose role is set here: invited by the owner, never in the company directory.
  member: PEOPLE.owner,
  employee: PEOPLE.receiver,
  // People of the managed cloud, never members of the organization.
  support: 'Jonas Weber',
  cloud: 'Sofia Marin',
  dutyBackup: 'Daniel Okafor',
};
// The four services the organization connected. writes: whether automatic write is on in Test.
export const SERVICES = {
  stores: { id: 'stores-desk', name: 'Stores desk', domain: 'stores.fernhill.example', mode: 'import', action: 'issue_equipment', manifest: 4, writes: true },
  air: { id: 'linnet-air', name: 'Linnet Air', domain: 'linnetair.example', mode: 'sdk', action: 'book_flight', manifest: 7, writes: true },
  hotel: { id: 'hotel-linden', name: 'Hotel Linden', domain: 'hotellinden.example', mode: 'plugin', action: 'reserve_room', manifest: 2, writes: true },
  // The read-only example: it takes no booking and no money.
  weather: { id: 'harbor-weather', name: 'Harbor Weather', domain: 'weather.harbor.example', mode: 'import', action: 'read_forecast', manifest: 1, writes: false },
} as const;
// The private-service example: the last unit is issued once.
export const UNIT = { item: 'Laptop 14-inch', sku: 'FH-LT-14', serial: 'FH-LT-0112', request: 'req_st_5521', competing: 'req_st_5522', issue: 'iss_7c41' };
export const OPS_IDS = {
  // Operations of the queue beside the flight of ids.ts (op_9f3k7c2a).
  hotel: 'op_2b7d4e1f',
  // The day before the flight of the story: another flight whose receipt support looks into, and the hotel item of its group, whose terms changed.
  flightBefore: 'op_5e1b9a4d',
  groupBefore: 'grp_5k9t3b',
  hotelReview: 'op_6c4f2b90',
  receiptBefore: 'rcp_3h8v5q2n',
  requestBefore: 'req_LA-88104',
  bookingBefore: 'LA3HT7',
  // The delivery of the flight's receipt to the recipient that was isolated the day before.
  flightDelivery: 'dlv_7c3w9p',
  flightEvent: 'evt_8m2d4k',
  stores: 'op_6a1c9d3e',
  storesLate: 'op_6a1c9d40',
  seatA: 'op_8e2f5a7b',
  seatB: 'op_8e2f5a7c',
  delivery: 'dlv_5t2k8m',
  event: 'evt_3n9q1r',
  policy: 'pol_orders',
  credential: 'cred_test_ci_41',
  credentialOld: 'cred_test_ci_40',
  recipientOk: 'https://hooks.fernhill.example/pactlatch',
  recipientBad: 'https://erp.fernhill.example/events',
  export: 'exp_4w7z2k',
  // The export the managed cloud makes of another organization.
  exportCloud: 'exp_9s2m6t',
  incident: 'INC-2026-014',
  incidentOld: 'INC-2026-011',
  case: 'CASE-2048',
  abuse: 'ABR-0311',
  region: 'eu-central',
  regionStandby: 'eu-north',
};
// The policy of the story: version 6 is published, version 7 is the draft that adds extra consent above 150.00 EUR.
export const POLICY = { name: 'Travel and stores', published: 6, draft: 7, threshold: (locale: Locale) => money(15000, locale) };
// K02: one hundred synthetic requests replayed against the draft. They add up to 100; coverage is 90 of 100.
export const REPLAY = { total: 100, stayAllowed: 60, stayDenied: 15, toConsent: 10, toReview: 5, noFacts: 10, covered: 90 };
// K01: the revocation of Atlas at 10:00 UTC and its three sites.
export const REVOCATION = { at: '30 Dec 2026, 10:00 UTC', revision: 12, confirmed: 1, of: 3 };
// Organizations of the managed cloud, for its operator. Each is a fictional customer on an .example domain.
export const CLOUD_ORGS = [
  { name: 'Fernhill Labs', slug: 'fernhill', region: 'eu-central', state: 'active' },
  { name: 'Quay Forum', slug: 'quay-forum', region: 'eu-central', state: 'active' },
  { name: 'Marlow Library', slug: 'marlow-library', region: 'eu-north', state: 'active' },
  { name: 'Brindle Sailing Club', slug: 'brindle-sailing', region: 'eu-central', state: 'suspended' },
  { name: 'Saltmarsh Outfitters', slug: 'saltmarsh', region: 'eu-central', state: 'active' },
  { name: 'Northgate Hosting', slug: 'northgate', region: 'eu-north', state: 'deletion-scheduled' },
] as const;

export const ops = (locale: Locale) => {
  const x = say3(locale);
  const at = (en: string, ru: string, lv: string) => x(en, ru, lv);
  // A word with its ring: an object, so a page can also take the word alone.
  const said = (text: string, tone: Tone) => ({ text, tone });
  return {
    // Moments of the story, in order. The zone is always written.
    at: {
      backup: at('29 Dec 2026, 03:00 EET', '29 декабря 2026, 03:00 EET', '2026. gada 29. decembrī, 03:00 EET'),
      backupChecked: at('29 Dec 2026, 03:40 EET', '29 декабря 2026, 03:40 EET', '2026. gada 29. decembrī, 03:40 EET'),
      restoreDrill: at('12 Dec 2026', '12 декабря 2026', '2026. gada 12. decembrī'),
      regionDrill: at('14 Oct 2026', '14 октября 2026', '2026. gada 14. oktobrī'),
      revoked: at('30 Dec 2026, 12:00 EET', '30 декабря 2026, 12:00 EET', '2026. gada 30. decembrī, 12:00 EET'),
      failed: at('29 Dec 2026, 12:40 EET', '29 декабря 2026, 12:40 EET', '2026. gada 29. decembrī, 12:40 EET'),
      switched: at('29 Dec 2026, 12:43 EET', '29 декабря 2026, 12:43 EET', '2026. gada 29. decembrī, 12:43 EET'),
      firstNotice: at('29 Dec 2026, 13:05 EET', '29 декабря 2026, 13:05 EET', '2026. gada 29. decembrī, 13:05 EET'),
      reconciled: at('29 Dec 2026, 13:25 EET', '29 декабря 2026, 13:25 EET', '2026. gada 29. decembrī, 13:25 EET'),
      now: at('29 Dec 2026, 14:10 EET', '29 декабря 2026, 14:10 EET', '2026. gada 29. decembrī, 14:10 EET'),
      handover: at('30 Dec 2026, 09:00 EET', '30 декабря 2026, 09:00 EET', '2026. gada 30. decembrī, 09:00 EET'),
      caseOpened: at('29 Dec 2026, 11:20 EET', '29 декабря 2026, 11:20 EET', '2026. gada 29. decembrī, 11:20 EET'),
      caseDue: at('30 Dec 2026, 11:20 EET', '30 декабря 2026, 11:20 EET', '2026. gada 30. decembrī, 11:20 EET'),
      accessEnds: at('5 Jan 2027, 11:20 EET', '5 января 2027, 11:20 EET', '2027. gada 5. janvārī, 11:20 EET'),
      rotation: at('15 Jan 2027, 00:00 UTC', '15 января 2027, 00:00 UTC', '2027. gada 15. janvārī, 00:00 UTC'),
    },
    // The window in which a confirmed write may have been lost when the database switched.
    lossWindow: '12:40:10 – 12:40:55 EET',
    // How a measure is known. Never write a measure without one of these three.
    basis: {
      fact: { text: x('Measured', 'Измерено', 'Izmērīts'), tone: 'held' } as Cell,
      estimate: { text: x('Estimate', 'Оценка', 'Aplēse'), tone: 'open' } as Cell,
      none: { text: x('No data', 'Нет данных', 'Nav datu'), tone: 'over' } as Cell,
    },
    // How the delivery of a receipt stands: one fact, one name, one ring on every page. An acknowledgment (ACK) is "Acknowledged", never "Confirmed".
    delivery: {
      ack: said(x('Acknowledged', 'Получена', 'Saņemta'), 'held'),
      sent: said(x('Sent, not acknowledged', 'Отправлена, о получении не сообщено', 'Nosūtīta, par saņemšanu nav ziņots'), 'open'),
      some: (got: number, of: number) => said(x(`Acknowledged by ${got} of ${of}`, `Получена: ${got} из ${of} получателей`, `Saņēmuši ${got} no ${of} saņēmējiem`), 'open'),
      // A recipient taken out of service until its owner returns it.
      isolated: said(x('Isolated', 'Изолирован', 'Izolēts'), 'alert'),
    },
    meterHead: [x('Measure', 'Показатель', 'Rādītājs'), x('Now', 'Сейчас', 'Tagad'), x('Limit', 'Предел', 'Robeža'), x('How it is known', 'Откуда известно', 'Kā zināms')] as [string, string, string, string],
    // The severities of an incident, as words. Targets are the cloud profile's own and are not a public promise.
    sev: {
      sev1: { text: x('SEV1: data, authority or everyone affected', 'SEV1: данные, полномочия или все пользователи', 'SEV1: dati, pilnvaras vai visi lietotāji'), tone: 'alert' } as Cell,
      sev2: { text: x('SEV2: partly degraded', 'SEV2: частичная деградация', 'SEV2: daļēji traucēts'), tone: 'alert' } as Cell,
      sev3: { text: x('SEV3: an ordinary case', 'SEV3: обычное обращение', 'SEV3: parasts gadījums'), tone: 'open' } as Cell,
    },
    // Said on every page that shows a measure, a cost or a count.
    demo: { kind: 'text', sim: true, text: x('Demonstration data: every number here is made up and measures nothing.', 'Демонстрационные данные: все числа вымышлены и ничего не измеряют.', 'Demonstrācijas dati: visi skaitļi ir izdomāti un neko nemēra.') } as Block,
    // The frames: an organization's console, and the installation in a managed cloud or run by its owner.
    frame: (user: string = STAFF.admin, env: 'test' | 'live' = 'test'): Frame => ({ org: ORG.name, user, env }),
    platform: (kind: 'cloud' | 'self', user: string = kind === 'cloud' ? STAFF.cloud : STAFF.owner): Frame => ({ platform: kind, user }),
  };
};
