export class DataError extends Error {
  constructor(title, message) {
    super(message);
    this.title = title;
  }
}

/** Parse and validate the file text. Kept separate from fetch so it can be tested. */
export function parseFilings(text) {
  if (text.trimStart().startsWith('<')) {
    // Dev servers answer a missing file with index.html.
    throw new DataError('Filing data not found', 'Expected the file at public/data/filings.json.');
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new DataError('Filing data is not valid JSON', e.message);
  }
  if (!data || !Array.isArray(data.filings)) {
    throw new DataError('Unexpected data structure', 'The file needs a top-level “filings” array.');
  }
  if (!data.filings.length) throw new DataError('No filings yet', 'The “filings” array is empty.');
  return data;
}
