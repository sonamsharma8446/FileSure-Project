// Display formatting only. All money inside the app is held in LAKH rupees.
const two = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const MINUS = '−';

export const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Compact rupee amount from a value in lakh: ₹8.91 lakh, ₹11.25 crore. */
export function money(lakh) {
  if (!isNum(lakh)) return 'Not available';
  const sign = lakh < 0 ? MINUS : '';
  const abs = Math.abs(lakh);
  return abs >= 100 ? `${sign}₹${two.format(abs / 100)} crore` : `${sign}₹${two.format(abs)} lakh`;
}

/** Full rupee figure, e.g. ₹11,24,60,000. */
export function rupees(lakh) {
  if (!isNum(lakh)) return 'Not available';
  return `${lakh < 0 ? MINUS : ''}₹${whole.format(Math.abs(Math.round(lakh * 100000)))}`;
}

/** A figure exactly as it was filed, with its filed unit. No conversion. */
export function asFiled(value, unit) {
  if (value === null || value === undefined) return 'Not filed';
  if (!isNum(value)) return String(value);
  const sign = value < 0 ? MINUS : '';
  const n = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 }).format(Math.abs(value));
  if (unit === 'rupees') return `${sign}₹${n}`;
  if (unit === 'lakhs') return `${sign}₹${n} lakh`;
  if (unit === 'crores') return `${sign}₹${n} crore`;
  return `${sign}${n} (unit: ${unit ?? 'not stated'})`;
}

export function percent(v, { signed = false } = {}) {
  if (!isNum(v)) return 'Not comparable';
  const n = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(Math.abs(v));
  return `${v < 0 ? MINUS : signed && v > 0 ? '+' : ''}${n}%`;
}

export function date(iso) {
  if (!iso) return 'Invalid date';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${iso}T00:00:00Z`));
}

export const fyLabel = (start) => `FY${start}–${String((start + 1) % 100).padStart(2, '0')}`;
export const list = (items) => new Intl.ListFormat('en-GB').format(items);
