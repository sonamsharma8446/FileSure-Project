import { asFiled, fyLabel, list, money } from './format.js';

export const CATEGORIES = {
  all: 'Everything', company: 'Company', financials: 'Accounts', filings: 'Annual returns',
  people: 'Directors', capital: 'Shares', debt: 'Loans', other: 'Other',
};

const rupeeAmount = (v) => (typeof v === 'number' ? money(v / 100000) : 'an unstated amount');

function describe(r) {
  const x = r.raw;
  const year = r.fy === null ? 'year not stated' : fyLabel(r.fy);
  switch (r.form) {
    case 'Incorporation':
      return ['Company incorporated', `Capital of ${rupeeAmount(x.capital_inr)}${x.directors?.length ? `; directors ${list(x.directors)}` : ''}.`];
    case 'Accounts':
      return [`${r.isRevision ? 'Revised accounts' : 'Accounts filed'} · ${year}`,
        `Revenue ${asFiled(x.revenue, x.unit)}, profit ${asFiled(x.profit, x.unit)} (as filed).`];
    case 'Annual return':
      return [`Annual return · ${year}`, `${x.shareholders ?? 'Unstated number of'} shareholders.`];
    case 'Share allotment':
      return ['Shares allotted', `${x.shares?.toLocaleString('en-IN') ?? 'Unstated number of'} shares, raising ${rupeeAmount(x.raised_inr)}.`];
    case 'Director joined':
      return [`${x.name ?? 'Director'} joined`, 'Director appointment. Date shown is the filing date.'];
    case 'Director left':
      return [`${x.name ?? 'Director'} left`, 'Director cessation. Date shown is the filing date.'];
    case 'Loan registered':
      return ['Loan registered', `${rupeeAmount(x.amount_inr)} from ${x.lender ?? 'unnamed lender'}.`];
    case 'Loan repaid':
      return ['Loan repaid', `${rupeeAmount(x.amount_inr)} to ${x.lender ?? 'unnamed lender'}.`];
    default:
      return [r.form, 'Filing type not recognised; see the original record.'];
  }
}

export function buildTimeline(unique, anomalies) {
  const serious = new Set(anomalies.filter((a) => a.severity === 'High').flatMap((a) => a.records));
  return unique
    .filter((r) => r.filed.iso)
    .map((r) => {
      const [title, text] = describe(r);
      return { key: r.key, iso: r.filed.iso, category: r.category, title, text, ref: r.id, form: r.form, flagged: serious.has(r.id) };
    })
    .sort((a, b) => a.iso.localeCompare(b.iso) || String(a.ref).localeCompare(String(b.ref)));
}
