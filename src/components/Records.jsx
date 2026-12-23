import { Fragment, useState } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import Section from './Section.jsx';
import Badge from './Badge.jsx';
import { date, fyLabel } from '../utils/format.js';

function statusOf(r, model) {
  if (r.duplicateOf) return ['Duplicate copy', 'Low'];
  if (model.series.some((p) => p.superseded.some((o) => o.key === r.key))) return ['Superseded', 'Low'];
  if (r.isRevision) return ['Revised', 'calc'];
  if (!r.known) return ['Unknown type', 'Medium'];
  return ['On record', 'plain'];
}

export default function Records({ model }) {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState('all');
  const [newest, setNewest] = useState(true);
  const [open, setOpen] = useState(null);
  const forms = [...new Set(model.records.map((r) => r.form))];
  const needle = query.trim().toLowerCase();
  const rows = model.records
    .filter((r) => (form === 'all' || r.form === form) && (!needle || `${JSON.stringify(r.raw)} ${r.fy === null ? '' : fyLabel(r.fy)}`.toLowerCase().includes(needle)))
    .sort((a, b) => (newest ? -1 : 1) * (a.filed.iso ?? '').localeCompare(b.filed.iso ?? ''));
  const flags = (r) => {
    const found = model.anomalies.filter((a) => a.records.includes(r.id));
    const worst = found[0];
    return worst ? <a href="#quality"><Badge tone={worst.severity}>{worst.severity}: {found.length} {found.length > 1 ? 'issues' : 'issue'}</Badge></a> : <span className="text-muted">None</span>;
  };
  const Arrow = newest ? ArrowDown : ArrowUp;
  const field = 'rounded-md border border-line bg-card px-3 py-2 text-sm';

  return (
    <Section id="records" title="Original filing records" intro={`All ${model.records.length} rows from the source file, including duplicates. Open a row to see it exactly as received.`}>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <label className={`${field} flex flex-1 items-center gap-2`}>
          <Search aria-hidden="true" className="size-4 text-muted" /><span className="sr-only">Search filings</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search ID, name, lender, amount, year" className="w-full bg-transparent outline-none" />
        </label>
        <select aria-label="Filing type" value={form} onChange={(e) => setForm(e.target.value)} className={field}>
          <option value="all">All filing types</option>
          {forms.map((f) => <option key={f}>{f}</option>)}
        </select>
        <button type="button" onClick={() => setNewest(!newest)} className={`${field} flex items-center justify-center gap-2`}>
          <Arrow aria-hidden="true" className="size-4" />{newest ? 'Newest first' : 'Oldest first'}
        </button>
      </div>
      <p className="label mb-2" aria-live="polite">{rows.length} of {model.records.length} records</p>
      {/* A table on wide screens; the same rows reflow into cards on phones. */}
      <table className="block w-full text-left text-sm md:table">
        <thead className="label hidden border-b border-line md:table-header-group">
          <tr>{['ID', 'Form', 'Filed', 'Financial year', 'Status', 'Data quality', ''].map((h, i) => <th key={i} className="px-3 py-2 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((r) => {
            const [status, tone] = statusOf(r, model);
            const cell = 'flex justify-between gap-4 px-3 py-1 before:text-muted before:content-[attr(data-label)] md:table-cell md:py-3 md:before:content-none';
            return (
              <Fragment key={r.key}>
                <tr className="mt-2 block rounded-lg border border-line bg-card py-2 md:table-row md:rounded-none md:border-x-0 md:border-t-0">
                  <td data-label="ID" className={`${cell} num font-medium`}>{r.id}</td>
                  <td data-label="Form" className={cell}>{r.form}</td>
                  <td data-label="Filed" className={`${cell} num`}>{r.filed.iso ? date(r.filed.iso) : String(r.raw.filed ?? 'Missing')}</td>
                  <td data-label="Year" className={`${cell} num`}>{r.fy === null ? '—' : fyLabel(r.fy)}</td>
                  <td data-label="Status" className={cell}><Badge tone={tone}>{status}</Badge></td>
                  <td data-label="Quality" className={cell}>{flags(r)}</td>
                  <td className="block px-3 py-1 md:table-cell">
                    <button type="button" aria-expanded={open === r.key} onClick={() => setOpen(open === r.key ? null : r.key)} className="font-medium text-green underline underline-offset-2">
                      {open === r.key ? 'Hide' : 'Original'}<span className="sr-only"> record {r.id}</span>
                    </button>
                  </td>
                </tr>
                {open === r.key && (
                  <tr className="block md:table-row">
                    <td colSpan={7} className="block md:table-cell"><pre className="overflow-x-auto rounded-lg bg-forest p-4 text-xs text-ivory">{JSON.stringify(r.raw, null, 2)}</pre></td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      {!rows.length && <p className="rounded-lg border border-dashed border-line p-8 text-center text-muted">No filings match. Clear the search or choose another type.</p>}
    </Section>
  );
}
