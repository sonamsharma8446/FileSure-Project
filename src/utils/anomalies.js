// Every rule reads the data; no company, year or amount is written into a rule.
// Wording is deliberately neutral: these are review points, not findings of error.
import { asFiled, date, fyLabel, isNum, list, money, percent } from './format.js';
import { growth } from './financials.js';
import { UNIT_TO_LAKH } from './normalize.js';

export const SEVERITY_ORDER = { High: 0, Medium: 1, Low: 2 };

export function detectAnomalies(model, series) {
  const { records, unique } = model;
  const out = [];
  const add = (a) => out.push({ verify: true, records: [], details: [], ...a });
  const ids = (rs) => rs.map((r) => r.id);

  for (const p of series.filter((x) => x.alternative)) {
    add({
      id: `unit-${p.fy}`, severity: 'High', title: `${fyLabel(p.fy)} figures look out of scale`,
      found: `Revenue is filed as ${asFiled(p.record.revenue.original, p.record.revenue.unit)}, far below the years on either side.`,
      why: 'If the unit label is wrong, growth for this year and the next is badly distorted. If it is right, revenue collapsed and then rebounded.',
      handled: `Kept as filed in every main figure and chart. ${money(p.alternative.revenue)} revenue and ${money(p.alternative.profit)} profit (reading the unit as crores) are shown only as a labelled, unverified comparison.`,
      records: [p.record.id],
    });
  }

  // Loans: match repayment to registration on lender + amount.
  const same = (a, b) => a.raw.lender === b.raw.lender && a.raw.amount_inr === b.raw.amount_inr;
  const registrations = unique.filter((r) => r.form === 'Loan registered');
  for (const rep of unique.filter((r) => r.form === 'Loan repaid')) {
    const reg = registrations.find((r) => same(r, rep));
    const amount = isNum(rep.raw.amount_inr) ? money(rep.raw.amount_inr / 100000) : 'an unstated amount';
    if (!reg) {
      add({ id: `loan-${rep.key}`, severity: 'Medium', title: 'Repayment without a matching registration',
        found: `${amount} shown as repaid to ${rep.raw.lender}, with no matching registration.`,
        why: 'The loan history may be incomplete.', handled: 'Shown in the timeline as filed.', records: [rep.id] });
    } else if (rep.filed.iso && reg.filed.iso && rep.filed.iso < reg.filed.iso) {
      add({ id: `loan-${rep.key}`, severity: 'High', title: 'Loan shows as repaid before it was registered',
        found: `${amount} from ${rep.raw.lender}: repayment filing dated ${date(rep.filed.iso)}, registration dated ${date(reg.filed.iso)}.`,
        why: 'It is unclear whether a charge is still open. There could be a wrong date, or two separate loans with one record missing.',
        handled: 'Both records are shown with their filed dates. Neither date is changed and the loan is not assumed closed.',
        records: [reg.id, rep.id] });
    }
  }

  const missing = series.filter((p) => p.missing);
  if (missing.length) {
    add({ id: 'missing-accounts', severity: 'Medium', title: `No accounts for ${list(missing.map((p) => fyLabel(p.fy)))}`,
      found: 'The dataset holds accounts for the years before and after, but not for this one.',
      why: 'The trend across the gap is unknown, and no year-on-year growth can be calculated for the following year.',
      handled: 'Left as an empty, marked slot in the charts. Nothing is estimated or interpolated.' });
  }

  const returnYears = new Set(unique.filter((r) => r.form === 'Annual return').map((r) => r.fy));
  const noReturn = series.map((p) => p.fy).filter((fy) => !returnYears.has(fy));
  if (noReturn.length) {
    add({ id: 'missing-returns', severity: 'Medium', title: `Annual returns absent for ${noReturn.length} of ${series.length} years`,
      found: `None in this dataset for ${list(noReturn.map(fyLabel))}.`,
      why: 'Shareholding cannot be traced through these years. Absence here does not prove the return was never filed.',
      handled: 'Reported as absent from the dataset only.' });
  }

  for (const p of series.filter((x) => x.superseded.length)) {
    const old = p.superseded[0];
    const marked = p.record.isRevision;
    add({ id: `revised-${p.fy}`, severity: 'Medium',
      title: marked ? `${fyLabel(p.fy)} accounts were revised` : `${fyLabel(p.fy)} has conflicting accounts`,
      found: `Revenue ${money(old.revenue.lakh)} → ${money(p.revenue)}; profit ${money(old.profit.lakh)} → ${money(p.profit)}.`,
      why: 'Anyone relying on the first filing has different figures. The dataset gives no reason for the change.',
      handled: `${marked ? 'The filing marked Revised' : 'The latest filing'} is used. The earlier figures stay visible in the chart and records.`,
      records: [old.id, p.record.id] });
  }

  const dupes = records.filter((r) => r.duplicateOf);
  for (const d of dupes) {
    const keep = records.find((r) => r.key === d.duplicateOf);
    add({ id: `dup-${d.key}`, severity: 'Low', title: `Filing ${d.id} appears twice`,
      found: `Same content; dates written as “${keep.raw.filed}” and “${d.raw.filed}”.`,
      why: 'Counting both would overstate the number of filings.',
      handled: 'Counted once. Both original rows remain in the records table.', verify: false, records: [d.id] });
  }

  const reused = [...new Set(unique.map((r) => r.id))].filter((id) => unique.filter((r) => r.id === id).length > 1);
  if (reused.length) {
    add({ id: 'reused-id', severity: 'Medium', title: 'One filing ID used for different records',
      found: `Affected: ${list(reused)}.`, why: 'The ID cannot identify a filing on its own.',
      handled: 'All records kept.', records: reused });
  }

  const units = [...new Set(unique.filter((r) => r.revenue).map((r) => r.revenue.unit))];
  if (units.length > 1) {
    add({ id: 'mixed-units', severity: 'Low', title: 'Accounts use different units',
      found: `Filings are stated in ${list(units.map(String))}.`,
      why: 'Comparing the raw numbers directly would be wrong by up to a factor of a crore.',
      handled: 'Converted to lakh using each filing’s own unit label. The filed number and unit are kept beside it.', verify: false });
  }

  const incomplete = unique.filter((r) => r.form === 'Accounts' &&
    (r.revenue.lakh === null || r.profit.lakh === null || r.fy === null || !(r.revenue.unit in UNIT_TO_LAKH)));
  if (incomplete.length) {
    add({ id: 'incomplete', severity: 'Medium', title: 'Accounts with missing or unreadable values',
      found: `Affected: ${list(ids(incomplete))}.`, why: 'Some figures cannot be calculated.',
      handled: 'Shown as not available; never replaced with zero.', records: ids(incomplete) });
  }

  // Large swings, computed on FILED values only.
  const have = series.filter((p) => !p.missing);
  const swings = [];
  for (let i = 1; i < have.length; i++) {
    const [a, b] = [have[i - 1], have[i]];
    const rev = growth(b.revenue, a.revenue);
    const flipped = isNum(a.profit) && isNum(b.profit) && Math.sign(a.profit) !== Math.sign(b.profit);
    if (!flipped && !(isNum(rev) && (rev >= 100 || rev <= -50))) continue;
    const caveats = [
      b.fy - a.fy > 1 && 'spans a missing year',
      (a.alternative || b.alternative) && 'affected by the unit question',
    ].filter(Boolean);
    swings.push(`${fyLabel(a.fy)} → ${fyLabel(b.fy)}: revenue ${percent(rev, { signed: true })}, profit ${money(a.profit)} → ${money(b.profit)}${caveats.length ? ` (${caveats.join('; ')})` : ''}`);
  }
  if (swings.length) {
    add({ id: 'swings', severity: 'Low', title: 'Large changes between filed years',
      found: `${swings.length} changes where revenue at least doubled or halved, or profit changed sign.`, details: swings,
      why: 'These can be real business events. They are worth asking about, and are not evidence of error or wrongdoing.',
      handled: 'Plotted as filed, with no smoothing or axis breaks.' });
  }

  const badDates = records.filter((r) => !r.filed.iso);
  const early = unique.filter((r) => r.fy !== null && r.filed.iso && r.filed.iso < `${r.fy + 1}-03-31`);
  const born = unique.find((r) => r.form === 'Incorporation')?.filed.iso;
  const preBirth = born ? unique.filter((r) => r.filed.iso && r.filed.iso < born) : [];
  const impossible = [...badDates, ...early, ...preBirth];
  if (impossible.length) {
    add({ id: 'invalid-dates', severity: 'High', title: 'Impossible or unreadable filing dates',
      found: `Affected: ${list(ids(impossible))}.`, why: 'Event order cannot be relied on.',
      handled: 'Original text is kept; unreadable dates are left out of the timeline.', records: ids(impossible) });
  }

  const slash = records.filter((r) => r.filed.format === 'dd/mm/yyyy');
  if (slash.length) {
    add({ id: 'date-format', severity: 'Low', title: 'Inconsistent date format',
      found: slash.map((r) => `${r.id} uses “${r.raw.filed}”`).join('; ') + '.',
      why: 'Mixed formats can cause day and month to be swapped.',
      handled: 'Read as day/month/year for sorting; the original text is preserved.', verify: false, records: ids(slash) });
  }

  // IDs mostly rise with filing date; a record far behind its predecessor is noted.
  const byId = [...unique].filter((r) => r.filed.iso).sort((a, b) => String(a.id).localeCompare(String(b.id), 'en', { numeric: true }));
  let newest = '';
  for (const r of byId) {
    if (newest && Date.parse(newest) - Date.parse(r.filed.iso) > 180 * 864e5) {
      add({ id: `sequence-${r.key}`, severity: 'Low', title: `Filing ${r.id} is out of ID order`,
        found: `Dated ${date(r.filed.iso)}, but a lower-numbered filing is dated ${date(newest)}.`,
        why: 'It may have been entered late or carry a wrong date. ID order is only an observed pattern, not a known rule.',
        handled: 'Sorted by filed date.', records: [r.id] });
    } else if (r.filed.iso > newest) newest = r.filed.iso;
  }

  const absent = [!model.cin && 'CIN', !model.status && 'company status'].filter(Boolean);
  if (absent.length) {
    add({ id: 'identity', severity: 'Low', title: `${list(absent)} not in the dataset`,
      found: 'The source file does not include these fields.', why: 'The company cannot be independently matched to a registry from this file.',
      handled: 'Shown as not available.' });
  }

  const unknown = unique.filter((r) => !r.known);
  if (unknown.length) {
    add({ id: 'unknown-type', severity: 'Low', title: 'Unrecognised filing types',
      found: list([...new Set(unknown.map((r) => r.form))]), why: 'Their meaning is not interpreted.',
      handled: 'Listed in the timeline and records without interpretation.', records: ids(unknown) });
  }

  return out.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}
