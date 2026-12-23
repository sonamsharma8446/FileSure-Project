// Sentences are assembled from the data; a sentence is skipped if its data is absent.
import { fyLabel, list, money } from './format.js';

const monthYear = (iso) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

const result = (p) => (p.profit === null ? 'no stated profit figure' : `a ${p.profit < 0 ? 'loss' : 'profit'} of ${money(Math.abs(p.profit))}`);

export function buildStory(model, series, summary) {
  const out = [];
  const born = model.unique.find((r) => r.form === 'Incorporation' && r.filed.iso);
  const have = series.filter((p) => !p.missing && p.revenue !== null);
  const first = have[0];

  if (born && first) {
    out.push(`Incorporated in ${monthYear(born.filed.iso)}, ${model.company} first reported revenue of ${money(first.revenue)} and ${result(first)} in ${fyLabel(first.fy)}.`);
  }
  const loss = have.find((p, i) => i > 0 && p.profit < 0 && have[i - 1].profit > 0);
  const raise = model.unique.find((r) => r.form === 'Share allotment' && r.filed.iso && typeof r.raw.raised_inr === 'number');
  if (loss) {
    const before = have[have.indexOf(loss) - 1];
    out.push(`${raise ? `It raised ${money(raise.raw.raised_inr / 100000)} in shares in ${monthYear(raise.filed.iso)} and` : 'It'} grew to ${money(before.revenue)} revenue in ${fyLabel(before.fy)}, then reported ${result(loss)} in ${fyLabel(loss.fy)}.`);
  }
  const { latest, missingYears } = summary;
  if (latest && latest !== first) {
    out.push(`The latest accounts, ${fyLabel(latest.fy)}, show revenue of ${money(latest.revenue)} and ${result(latest)}.`);
  }
  const caveats = [];
  const odd = series.filter((p) => p.alternative);
  if (odd.length) caveats.push(`${list(odd.map((p) => `${fyLabel(p.fy)} is filed at ${money(p.revenue)} revenue, which looks out of scale and needs checking`))}`);
  if (missingYears.length) caveats.push(`${list(missingYears.map(fyLabel))} accounts are missing`);
  if (caveats.length) out.push(`Read the trend with care: ${caveats.join(', and ')}.`);
  return out;
}
