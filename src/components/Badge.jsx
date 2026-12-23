// Colour is always paired with the word, never used on its own.
const TONES = {
  High: 'bg-critical/12 text-[#8f342d] border-critical/40',
  Medium: 'bg-warning/15 text-[#8a4a14] border-warning/40',
  Low: 'bg-lavender/25 text-[#4b3b72] border-lavender/60',
  fact: 'bg-card text-forest border-line',
  calc: 'bg-lime/40 text-forest border-lime',
  assumption: 'bg-lavender/30 text-[#4b3b72] border-lavender border-dashed',
  plain: 'bg-ivory text-muted border-line',
};

export default function Badge({ tone = 'plain', children }) {
  return <span className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight ${TONES[tone]}`}>{children}</span>;
}
