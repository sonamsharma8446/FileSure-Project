import Section from './Section.jsx';
import Badge from './Badge.jsx';

const STEPS = [
  ['Unit conversion', 'Each figure is converted to lakh using the unit on its own filing: rupees ÷ 1,00,000; lakhs × 1; crores × 100. Unknown units are not converted.'],
  ['Duplicate handling', 'Records identical in everything but date spelling are counted once. The copy stays in the records table.'],
  ['Revised filings', 'For each year, a filing marked Revised wins; otherwise the latest filed. Earlier figures are kept and shown.'],
  ['Missing data', 'Gaps stay empty. No estimates, no interpolation, no zeros. Growth is only calculated between consecutive years.'],
  ['Calculations', 'Growth = (current − previous) ÷ |previous| × 100. Margin = profit ÷ revenue × 100. Rounded only for display.'],
  ['Suspicious values', 'A lakh figure under 10% of both neighbours, where the crore reading would fit, is flagged. The filed value is still used everywhere; the alternative is comparison only.'],
];

const KINDS = [
  ['fact', 'Filed', 'Taken from a filing. The original number and unit are kept untouched.'],
  ['calc', 'Calculated', 'Converted or derived from filed figures.'],
  ['assumption', 'Assumption', 'An interpretation that has not been verified.'],
];

export default function Methodology() {
  return (
    <Section id="method" title="How the data was processed" intro="The original file is read and never written to. Converted values are stored separately from the originals.">
      <ul className="mb-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-8">
        {KINDS.map(([tone, name, text]) => <li key={name} className="flex items-baseline gap-2 text-sm"><Badge tone={tone}>{name}</Badge><span>{text}</span></li>)}
      </ul>
      <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
        {STEPS.map(([k, v]) => <div key={k} className="border-t-2 border-forest pt-3"><dt className="font-semibold">{k}</dt><dd className="mt-1 text-sm text-muted">{v}</dd></div>)}
      </dl>
    </Section>
  );
}
