import { isNum } from './format.js';

/** Pick one set of accounts per year: a marked revision wins, then the latest filed. */
export function selectAccounts(records) {
  const rank = (r) => `${r.isRevision ? 1 : 0}|${r.filed.iso ?? ''}`;
  const sorted = [...records].sort((a, b) => rank(b).localeCompare(rank(a)));
  return { selected: sorted[0], superseded: sorted.slice(1) };
}

/** One entry per year from first to last accounts, with gaps kept as `missing`. */
export function buildSeries(unique) {
  const byYear = new Map();
  for (const r of unique) {
    if (r.form === 'Accounts' && r.fy !== null) byYear.set(r.fy, [...(byYear.get(r.fy) ?? []), r]);
  }
  if (!byYear.size) return [];
  const years = [...byYear.keys()];
  const series = [];
  for (let fy = Math.min(...years); fy <= Math.max(...years); fy++) {
    const found = byYear.get(fy);
    if (!found) {
      series.push({ fy, missing: true, revenue: null, profit: null, superseded: [], alternative: null });
      continue;
    }
    const { selected, superseded } = selectAccounts(found);
    series.push({
      fy,
      missing: false,
      record: selected,
      superseded,
      revenue: selected.revenue.lakh,
      profit: selected.profit.lakh,
      alternative: null,
    });
  }
  return addUnitAlternatives(series);
}

/**
 * Heuristic for a possibly mislabelled unit. It NEVER changes `revenue` or
 * `profit`; it only attaches `alternative` for side-by-side comparison.
 * Trigger: filed in lakhs, under 10% of both neighbouring years, and reading it
 * as crores (x100) would put it in a plausible range of them.
 */
export function addUnitAlternatives(series) {
  const filed = series.filter((p) => isNum(p.revenue));
  filed.forEach((p, i) => {
    const prev = filed[i - 1];
    const next = filed[i + 1];
    if (!prev || !next || p.record.revenue.unit !== 'lakhs') return;
    const low = Math.min(prev.revenue, next.revenue);
    const high = Math.max(prev.revenue, next.revenue);
    const asCrore = p.revenue * 100;
    if (p.revenue > 0 && p.revenue < low * 0.1 && asCrore >= low * 0.5 && asCrore <= high * 2) {
      p.alternative = {
        assumedUnit: 'crores',
        revenue: Number(asCrore.toFixed(6)),
        profit: isNum(p.profit) ? Number((p.profit * 100).toFixed(6)) : null,
      };
    }
  });
  return series;
}

/** Percentage change on the size of the base, so loss -> profit reads as positive. */
export function growth(current, previous) {
  return isNum(current) && isNum(previous) && previous !== 0
    ? ((current - previous) / Math.abs(previous)) * 100
    : null;
}

export function margin(profit, revenue) {
  return isNum(profit) && isNum(revenue) && revenue !== 0 ? (profit / revenue) * 100 : null;
}

export function summarize(series) {
  const available = series.filter((p) => !p.missing);
  const latest = [...available].reverse().find((p) => isNum(p.revenue)) ?? null;
  // Growth is year-on-year only: a gap means "not comparable", never a 2-year jump.
  const previous = latest ? (series.find((p) => p.fy === latest.fy - 1 && !p.missing) ?? null) : null;
  return {
    latest,
    previous,
    revenueGrowth: growth(latest?.revenue, previous?.revenue),
    alternativeGrowth: previous?.alternative ? growth(latest.revenue, previous.alternative.revenue) : null,
    margin: margin(latest?.profit, latest?.revenue),
    yearsAvailable: available.length,
    missingYears: series.filter((p) => p.missing).map((p) => p.fy),
  };
}
