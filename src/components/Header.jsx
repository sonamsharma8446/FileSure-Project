import { date, fyLabel } from '../utils/format.js';

const LINKS = [['story', 'Story'], ['overview', 'Financials'], ['timeline', 'Timeline'], ['quality', 'Data quality'], ['method', 'Method'], ['records', 'Records']];

export default function Header({ model }) {
  const dates = model.timeline.map((e) => e.iso);
  const years = model.series;
  const facts = [
    ['CIN', model.cin ?? 'Not in dataset'],
    ['Status', model.status ?? 'Not in dataset'],
    ['Filings dated', dates.length ? `${date(dates[0])} – ${date(dates.at(-1))}` : 'Not available'],
    ['Accounts cover', years.length ? `${fyLabel(years[0].fy)} to ${fyLabel(years.at(-1).fy)}` : 'None'],
  ];
  return (
    <>
      <nav aria-label="Sections" className="sticky top-0 z-20 border-b border-line bg-ivory">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 sm:px-8">
          <a href="#top" className="flex shrink-0 items-center gap-2 py-3 text-lg font-bold tracking-tight text-forest">
            <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-forest text-sm text-lime">F</span>
            FileSure
          </a>
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto sm:justify-end">
            {LINKS.map(([id, text]) => (
              <a key={id} href={`#${id}`} className="shrink-0 rounded-md px-2.5 py-3 text-sm text-muted transition-colors hover:text-forest">{text}</a>
            ))}
          </div>
        </div>
      </nav>
      <header id="top" className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-8">
        <p className="text-sm font-medium text-green">Company intelligence</p>
        <h1 className="mt-1 break-words text-3xl font-semibold tracking-tight text-forest sm:text-5xl">{model.company}</h1>
        <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
          {facts.map(([k, v]) => (
            <div key={k}><dt className="label">{k}</dt><dd className="num text-sm font-medium">{v}</dd></div>
          ))}
        </dl>
      </header>
    </>
  );
}
