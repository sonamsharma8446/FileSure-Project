import { useEffect, useState } from 'react';
import { DataError, parseFilings } from '../utils/load.js';
import { buildModel } from '../utils/model.js';

export function useFilings() {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}data/filings.json`);
        if (!res.ok) throw new DataError('Filing data not found', `The server returned ${res.status}.`);
        const model = buildModel(parseFilings(await res.text()));
        if (live) setState({ status: 'ready', model });
      } catch (error) {
        if (live) setState({ status: 'error', title: error.title ?? 'Could not build the dashboard', message: error.message });
      }
    })();
    return () => { live = false; };
  }, []);
  return state;
}
