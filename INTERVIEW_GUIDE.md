# Explaining the code

## The one-line architecture
`filings.json` → `load` (validate) → `normalize` → `financials` → `anomalies` / `timeline` / `story` → React components.
`utils/model.js` runs that chain; `hooks/useFilings.js` fetches the file and calls it. The data code has no React in it, so it can be tested with plain Node.

## Main files (all under src/)
| File | What it does |
|---|---|
| utils/normalize.js | Freezes a copy of each raw record in `raw`; adds parsed date, financial year, value in lakh; marks duplicates |
| utils/financials.js | One entry per year, revision selection, gap handling, unit-doubt heuristic, growth and margin |
| utils/anomalies.js | One rule per problem; each returns severity, found, why, handled, verify |
| utils/timeline.js | Turns records into dated, plain-language events |
| utils/story.js | Builds sentences from data; skips any sentence it has no data for |
| utils/format.js | Indian number formatting. Display only |
| utils/load.js | Friendly errors for missing, broken or empty files |
| App.jsx + components/ | One component per dashboard section |
| tests/data.test.js | 11 tests, including "original records are unchanged" |

## Calculations (FY2024-25)
- Unit conversion: rupees ÷ 100,000; crores × 100. Example: 18,40,000 rupees = 18.4 lakh.
- Margin: 102.3 ÷ 1124.6 × 100 = 9.10%.
- Growth as filed: (1124.6 − 8.91) ÷ 8.91 × 100 = 12,521.8%.
- Growth if 8.91 means crore: (1124.6 − 891) ÷ 891 × 100 = 26.2%.
- Dividing by |previous| keeps the sign meaningful when the previous value is a loss.
- No growth is calculated across a missing year (FY2019-20 to FY2021-22 is two years).

## The unit check
Flag only when the year is filed in lakhs, is under 10% of both neighbours, and × 100 lands between half the lower neighbour and twice the higher.
It adds an `alternative` field and never changes `revenue`. The thresholds are judgement calls.

## Design decisions to defend
- **Filed value is the default.** The software cannot know the true unit; a person has to check the accounts.
- **12,521.8% is shown, not hidden**, with the 26.2% reading beside it, labelled as an assumption.
- **Separate revenue and profit charts.** Profit is about a tenth of revenue; a shared axis flattens it and two axes mislead.
- **Bars, not lines.** A missing year stays visibly empty; nothing is joined across it.
- **Filing strip** shows gaps and doubts before the reader sees any number.
- **Duplicates are marked, not removed**, so every source row can still be audited.
- **No backend.** One static file does not need one.

## Likely questions
- *What would you do with more data?* Move the pipeline server-side, take units and revision links from the source, add per-company routes.
- *Is the loan an error?* Unknown. It could be a wrong date or a missing second loan.
- *Why not auto-correct the unit?* A confident wrong number is worse than a flagged one for a CA or lawyer.
