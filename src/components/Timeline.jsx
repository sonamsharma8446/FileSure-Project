import { useState } from 'react';
import Section from './Section.jsx';
import Badge from './Badge.jsx';
import { date } from '../utils/format.js';
import { CATEGORIES } from '../utils/timeline.js';

export default function Timeline({ events }) {
  const [filter, setFilter] = useState('all');
  const present = Object.keys(CATEGORIES).filter((c) => c === 'all' || events.some((e) => e.category === c));
  const shown = events.filter((e) => filter === 'all' || e.category === filter);
  const years = Map.groupBy ? Map.groupBy(shown, (e) => e.iso.slice(0, 4)) : shown.reduce((m, e) => m.set(e.iso.slice(0, 4), [...(m.get(e.iso.slice(0, 4)) ?? []), e]), new Map());
  return (
    <Section id="timeline" title="Company timeline" intro="Oldest first. Dates are filing dates, which may differ from when the event took place. Exact duplicates appear once.">
      <div role="group" aria-label="Filter events" className="mb-8 flex flex-wrap gap-2">
        {present.map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
            className="rounded-md border border-line bg-card px-3 py-1.5 text-sm transition-colors aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-lime">
            {CATEGORIES[c]}
          </button>
        ))}
      </div>
      {!shown.length && <p className="text-muted">No dated events.</p>}
      {[...years].map(([year, items]) => (
        <div key={year} className="grid gap-2 md:grid-cols-[10rem_1fr]">
          <h3 className="display text-3xl text-green md:sticky md:top-20 md:self-start">{year}</h3>
          <ol className="mb-8 border-l-2 border-line">
            {items.map((e) => (
              <li key={e.key} className="relative pb-6 pl-6 last:pb-0">
                <span aria-hidden="true" className={`absolute -left-[7px] top-1.5 size-3 rounded-full border-2 border-ivory ${e.flagged ? 'bg-warning' : 'bg-forest'}`} />
                <p className="num label">{date(e.iso)} · {e.ref} · {e.form}</p>
                <p className="mt-0.5 font-semibold">{e.title} {e.flagged && <Badge tone="High">Needs verification</Badge>}</p>
                <p className="text-sm text-muted">{e.text}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </Section>
  );
}
