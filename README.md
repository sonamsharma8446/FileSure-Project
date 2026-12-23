# FileSure: company storytelling dashboard

Internship take-home prototype. Not an official FileSure product. The company and all figures in the dataset are made up.

## Run
Needs Node 20.19+ (or 22.12+).

    npm install
    npm run dev       # http://localhost:5173
    npm test          # data-layer tests
    npm run build     # output in dist/
    npm run preview   # serve the build

## Deploy
Any static host. Build command `npm run build`, output folder `dist`.
Vercel or Netlify: import the repository with those two settings. GitHub Pages: publish `dist` (paths are relative).

## Features
Story, filing strip by year, metrics, revenue and profit charts with comparison toggle and table view, filterable timeline,
expandable data-quality list, methodology, searchable/filterable/sortable records with original JSON, loading and error states.

## Data points to check
| Severity | Item |
|---|---|
| High | FY2023-24 filed at ₹8.91 lakh (possibly crore; unverified) |
| High | ₹1.20 crore loan: repayment dated 30 Jun 2019, registration 20 Jan 2020 |
| Medium | No FY2020-21 accounts |
| Medium | No annual returns for 6 of 9 years |
| Medium | FY2021-22 accounts revised |
| Low | S1081 duplicated; mixed units; large year changes; mixed date formats; S1190 out of ID order; CIN and status absent |

## Assumptions
- Each filing's unit label is applied as written (1 lakh = 1,00,000; 1 crore = 100 lakh).
- Slash dates are day/month/year.
- A filing marked "Revised" replaces the earlier one for that year.
- Timeline dates are filing dates, not necessarily event dates.
- "Large change" means revenue doubled or halved, or profit changed sign. These thresholds are a design choice.

## Known limitations
- One company, one static file; no company search, since there is nothing else to search.
- The unit check needs a filed year on both sides and only tests "lakhs that should be crores".
- A wrong unit in the latest or first year would not be caught.
- Loans are matched on lender and amount only.
- Latest accounts are FY2024-25; the dataset has nothing later.
- The single JavaScript bundle is about 690 kB (204 kB gzipped), mostly the chart library.
