// Turns raw filing records into normalised ones. The raw object is frozen and
// carried along untouched in `raw`; every converted value lives in a new field.
import { isNum } from './format.js';

// ASSUMPTION: the `unit` label on a filing is applied literally. 1 lakh = 1,00,000.
export const UNIT_TO_LAKH = { rupees: 1 / 100000, lakhs: 1, crores: 100 };

export const KNOWN_FORMS = {
  Incorporation: 'company',
  Accounts: 'financials',
  'Annual return': 'filings',
  'Share allotment': 'capital',
  'Director joined': 'people',
  'Director left': 'people',
  'Loan registered': 'debt',
  'Loan repaid': 'debt',
};

function deepFreeze(o) {
  if (o && typeof o === 'object') Object.values(o).forEach(deepFreeze);
  return Object.freeze(o);
}

/** Accepts YYYY-MM-DD and DD/MM/YYYY. Impossible dates (31 Feb) are rejected. */
export function parseDate(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  let parts = m && [m[1], m[2], m[3]];
  let format = 'iso';
  if (!m) {
    // ASSUMPTION: slash dates are day-first, the Indian convention.
    m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
    parts = m && [m[3], m[2], m[1]];
    format = 'dd/mm/yyyy';
  }
  if (!parts) return { iso: null, original: value ?? null, format: 'unreadable' };
  const [y, mo, d] = parts.map(Number);
  const check = new Date(Date.UTC(y, mo - 1, d));
  const real = check.getUTCFullYear() === y && check.getUTCMonth() === mo - 1 && check.getUTCDate() === d;
  return { iso: real ? parts.join('-') : null, original: value, format: real ? format : 'unreadable' };
}

/** "2018-19" -> 2018. Returns null for anything that is not two consecutive years. */
export function parseFinancialYear(value) {
  const m = /^(\d{4})-(\d{2})$/.exec(value ?? '');
  return m && (Number(m[1]) + 1) % 100 === Number(m[2]) ? Number(m[1]) : null;
}

function figure(value, unit) {
  const factor = UNIT_TO_LAKH[unit];
  // Unknown unit or non-number: keep the original, do not guess a conversion.
  const lakh = isNum(value) && factor !== undefined ? Number((value * factor).toFixed(6)) : null;
  return { original: value ?? null, unit: unit ?? null, lakh };
}

export function normalizeRecord(source, index) {
  const raw = deepFreeze(structuredClone(source && typeof source === 'object' ? source : { value: source }));
  const form = typeof raw.form === 'string' && raw.form ? raw.form : 'Unknown';
  return {
    key: `${raw.id ?? 'no-id'}#${index}`,
    index,
    raw,
    id: raw.id ?? 'No ID',
    form,
    category: KNOWN_FORMS[form] ?? 'other',
    known: form in KNOWN_FORMS,
    filed: parseDate(raw.filed),
    fy: parseFinancialYear(raw.financial_year),
    revenue: form === 'Accounts' ? figure(raw.revenue, raw.unit) : null,
    profit: form === 'Accounts' ? figure(raw.profit, raw.unit) : null,
    isRevision: /revis/i.test(raw.note ?? ''),
    duplicateOf: null,
  };
}

// Two records match when everything except date *spelling* is identical.
const fingerprint = (r) =>
  JSON.stringify(
    Object.entries({ ...r.raw, filed: r.filed.iso ?? r.raw.filed }).sort(([a], [b]) => a.localeCompare(b)),
  );

export function normalize(data) {
  const records = data.filings.map(normalizeRecord);
  const groups = new Map();
  for (const r of records) {
    const k = fingerprint(r);
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  for (const group of groups.values()) {
    // Keep the copy with a standard date; mark the others, never delete them.
    const keep = group.find((r) => r.filed.format === 'iso') ?? group[0];
    for (const r of group) if (r !== keep) r.duplicateOf = keep.key;
  }
  return {
    company: typeof data.company === 'string' && data.company ? data.company : 'Company name not in dataset',
    cin: data.cin ?? null,
    status: data.status ?? null,
    note: data.note ?? null,
    records,
    unique: records.filter((r) => !r.duplicateOf),
  };
}
