import { useFilings } from './hooks/useFilings.js';
import Header from './components/Header.jsx';
import Story from './components/Story.jsx';
import Overview from './components/Overview.jsx';
import Performance from './components/Performance.jsx';
import Timeline from './components/Timeline.jsx';
import Anomalies from './components/Anomalies.jsx';
import Methodology from './components/Methodology.jsx';
import Records from './components/Records.jsx';

export default function App() {
  const state = useFilings();
  if (state.status === 'loading') return <p className="p-10 text-muted">Reading filings…</p>;
  if (state.status === 'error') {
    return (
      <main role="alert" className="mx-auto max-w-lg px-6 py-24">
        <h1 className="text-2xl font-semibold text-forest">{state.title}</h1>
        <p className="mt-3 text-muted">{state.message}</p>
      </main>
    );
  }
  const { model } = state;
  return (
    <>
      <Header model={model} />
      <main className="mx-auto max-w-6xl px-4 sm:px-8">
        <Story model={model} />
        <Overview model={model} />
        <Performance series={model.series} />
        <Timeline events={model.timeline} />
        <Anomalies anomalies={model.anomalies} />
        <Methodology />
        <Records model={model} />
      </main>
      <footer className="border-t border-line px-4 py-8 text-center text-xs text-muted">
        Internship assignment prototype, not an official FileSure product. {model.note}
      </footer>
    </>
  );
}
