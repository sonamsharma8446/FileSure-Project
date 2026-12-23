// The whole pipeline in one place: raw JSON -> everything the UI needs.
import { normalize } from './normalize.js';
import { buildSeries, summarize } from './financials.js';
import { detectAnomalies } from './anomalies.js';
import { buildTimeline } from './timeline.js';
import { buildStory } from './story.js';

export function buildModel(data) {
  const model = normalize(data);
  const series = buildSeries(model.unique);
  const summary = summarize(series);
  const anomalies = detectAnomalies(model, series);
  return {
    ...model,
    series,
    summary,
    anomalies,
    timeline: buildTimeline(model.unique, anomalies),
    story: buildStory(model, series, summary),
  };
}
