import { fyLabel, money, percent } from '../utils/format.js';

/** The filing strip: every year at a glance, including what is absent or doubtful. */
function FilingStrip({ series }) {
  return (
    <div className="mt-10">
      <p className="text-xs font-medium text-ivory/70">Accounts on file, year by year</p>
      <ol className="mt-2 grid grid-cols-3 gap-1 sm:grid-cols-5 lg:grid-cols-9">
        {series.map((p) => {
          const [state, style] = p.missing ? ['Missing', 'border-dashed border-warning text-warning']
            : p.alternative ? ['Check unit', 'border-warning bg-warning text-ink']
            : p.superseded.length ? ['Revised', 'border-lavender bg-lavender text-ink']
            : p.profit < 0 ? ['Loss', 'border-critical bg-critical/30 text-ivory']
            : ['Profit', 'border-ivory/20 bg-ivory/10 text-ivory'];
          return (
            <li key={p.fy} className={`rounded-md border px-2 py-2 ${style}`}>
              <span className="num block text-xs font-semibold">{fyLabel(p.fy)}</span>
              <span className="block text-[11px]">{state}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Story({ model }) {
  const { story, series, summary } = model;
  return (
    <section id="story" aria-label="Company story" className="rise -mx-4 bg-forest px-4 py-10 text-ivory sm:mx-0 sm:mb-4 sm:rounded-2xl sm:px-10 sm:py-12">
      <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <h2 className="text-sm font-medium text-lime">The story so far</h2>
          <div className="mt-4 space-y-3 text-lg leading-relaxed sm:text-xl">
            {story.length ? story.map((s) => <p key={s}>{s}</p>) : <p>There is not enough filing data to describe this company.</p>}
          </div>
        </div>
        {summary.latest && (
          <div className="border-t border-ivory/20 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="text-sm text-ivory/70">Latest revenue, {fyLabel(summary.latest.fy)}</p>
            <p className="display mt-2 text-4xl text-lime sm:text-5xl">{money(summary.latest.revenue)}</p>
            <p className="mt-6 text-sm text-ivory/70">Profit</p>
            <p className="display mt-2 text-3xl">{money(summary.latest.profit)}</p>
            <p className="mt-6 text-sm text-ivory/70">Profit margin (calculated)</p>
            <p className="display mt-2 text-3xl">{percent(summary.margin)}</p>
          </div>
        )}
      </div>
      {series.length > 0 && <FilingStrip series={series} />}
    </section>
  );
}
