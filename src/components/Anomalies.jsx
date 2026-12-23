import { ChevronDown } from 'lucide-react';
import Section from './Section.jsx';
import Badge from './Badge.jsx';
import { SEVERITY_ORDER } from '../utils/anomalies.js';

export default function Anomalies({ anomalies }) {
  const counts = Object.keys(SEVERITY_ORDER).map((s) => [s, anomalies.filter((a) => a.severity === s).length]);
  return (
    <Section id="quality" title="Hidden problems and data quality"
      intro="Points to check before relying on these figures. None of them is a finding of fraud or error."
      action={<p className="flex gap-2">{counts.map(([s, n]) => <Badge key={s} tone={s}>{n} {s}</Badge>)}</p>}>
      {!anomalies.length && <p>No issues were detected by the current rules.</p>}
      <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
        {anomalies.map((a, i) => (
          <details key={a.id} open={i < 2} className="group">
            <summary className="flex cursor-pointer list-none items-start gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
              <span className="w-16 shrink-0"><Badge tone={a.severity}>{a.severity}</Badge></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{a.title}</span>
                <span className="block text-sm text-muted">{a.found}</span>
              </span>
              <ChevronDown aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-5 sm:pl-[6.25rem] sm:pr-10">
              {a.details.length > 0 && <ul className="num mb-4 list-disc space-y-1 pl-5 text-sm">{a.details.map((d) => <li key={d}>{d}</li>)}</ul>}
              <dl className="grid gap-4 text-sm md:grid-cols-2">
                <div><dt className="label">Why it matters</dt><dd>{a.why}</dd></div>
                <div><dt className="label">How it was handled</dt><dd>{a.handled}</dd></div>
              </dl>
              <p className="mt-3 text-sm font-medium">{a.verify ? 'Manual verification needed.' : 'No manual verification needed.'}
                {a.records.length > 0 && <span className="num font-normal text-muted"> Records: {[...new Set(a.records)].join(', ')}</span>}
              </p>
            </div>
          </details>
        ))}
      </div>
    </Section>
  );
}
