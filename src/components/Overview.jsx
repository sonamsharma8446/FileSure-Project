import Section from './Section.jsx';
import Badge from './Badge.jsx';
import { asFiled, fyLabel, list, money, percent, rupees } from '../utils/format.js';

function Metric({ label, value, note, tag, tone, className = '', children }) {
  return (
    <div className={`rounded-xl border p-5 ${tone ?? 'border-line bg-card'} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="label">{label}</p>{tag}</div>
      <p className="display mt-3 break-words text-3xl text-forest">{value}</p>
      <p className="mt-2 text-sm text-muted">{note}</p>
      {children}
    </div>
  );
}

export default function Overview({ model }) {
  const { summary: s } = model;
  if (!s.latest) {
    return <Section id="overview" title="Financial overview"><p>No accounts with usable revenue figures were found.</p></Section>;
  }
  const { latest, previous } = s;
  const year = fyLabel(latest.fy);
  const filed = (f) => `Filed as ${asFiled(f.original, f.unit)}`;
  const calc = <Badge tone="calc">Calculated</Badge>;
  return (
    <Section id="overview" title="Financial overview" intro={`Latest accounts on file are for ${year}. “Filed” figures come from the company’s records; “Calculated” figures are worked out from them.`}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label={`Revenue, ${year}`} value={money(latest.revenue)} tag={<Badge tone="fact">Filed</Badge>} note={`${rupees(latest.revenue)} · ${filed(latest.record.revenue)}`} />
        <Metric label={`${latest.profit < 0 ? 'Loss' : 'Profit'}, ${year}`} value={money(latest.profit)} tag={<Badge tone="fact">Filed</Badge>} note={`${rupees(latest.profit)} · ${filed(latest.record.profit)}`} />
        <Metric label={`Profit margin, ${year}`} value={percent(s.margin)} tag={calc} note="Profit ÷ revenue × 100" />
        <Metric label="Financial years with accounts" value={s.yearsAvailable} tag={calc} note={s.missingYears.length ? `Missing: ${list(s.missingYears.map(fyLabel))}` : 'No gaps in the range'} />
        <Metric
          className="sm:col-span-2 lg:col-span-4"
          tone={previous?.alternative ? 'border-warning bg-card' : undefined}
          label={previous ? `Revenue growth, ${fyLabel(previous.fy)} to ${year}` : 'Revenue growth'}
          tag={calc}
          value={percent(s.revenueGrowth, { signed: true })}
          note={previous ? `Using ${fyLabel(previous.fy)} revenue as filed: ${asFiled(previous.record.revenue.original, previous.record.revenue.unit)}.` : 'The preceding year is not available.'}
        >
          {previous?.alternative && (
            <div className="mt-4 rounded-lg border border-dashed border-lavender bg-lavender/15 p-4 text-sm">
              <Badge tone="assumption">Assumption, needs verification</Badge>
              <p className="mt-2">
                If {fyLabel(previous.fy)} revenue is really {money(previous.alternative.revenue)} (crores, not lakhs), growth would be{' '}
                <strong className="num text-base">{percent(s.alternativeGrowth, { signed: true })}</strong>. Check the signed accounts before quoting either figure.
              </p>
            </div>
          )}
        </Metric>
      </div>
    </Section>
  );
}
