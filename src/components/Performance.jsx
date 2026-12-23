import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Section from './Section.jsx';
import Badge from './Badge.jsx';
import { asFiled, fyLabel, money, rupees } from '../utils/format.js';

const C = { forest: '#173C35', green: '#397A63', loss: '#C95E55', alt: '#B9A8D8', warn: '#E58A45', line: '#DEDBCD', muted: '#5F655C', card: '#FFFEFA' };

function Tip({ active, payload, showAlt }) {
  const p = active && payload?.[0]?.payload;
  if (!p) return null;
  return (
    <div className="num max-w-64 rounded-lg border border-line bg-card p-3 text-xs shadow-sm">
      <p className="text-sm font-semibold text-forest">{p.label}</p>
      {p.missing ? <p className="mt-1">No accounts in the dataset. Not estimated.</p> : (
        <>
          <p className="mt-1">Revenue: <b>{rupees(p.revenue)}</b></p>
          <p>Profit: <b>{rupees(p.profit)}</b></p>
          <p className="mt-1 text-muted">Filed as {asFiled(p.record.revenue.original, p.record.revenue.unit)} / {asFiled(p.record.profit.original, p.record.profit.unit)} ({p.record.id})</p>
          {p.superseded.map((o) => <p key={o.key} className="mt-1">Earlier filing {o.id}: {money(o.revenue.lakh)} / {money(o.profit.lakh)}</p>)}
          {p.alternative && <p className="mt-1 text-[#8a4a14]">Unit looks inconsistent.{showAlt && ` Assumed crore reading: ${money(p.alternative.revenue)} / ${money(p.alternative.profit)}.`}</p>}
        </>
      )}
    </div>
  );
}

function Chart({ data, field, altField, colour, height, showAlt }) {
  // Drawn from the bar's own geometry so markers stay on their bar when a second series is shown.
  const annotate = (props) => {
    const p = data[props.index];
    if (!p || p.missing) return null;
    const value = p[field];
    const cx = props.x + props.width / 2;
    const top = Math.min(props.y, props.y + props.height);
    const bottom = Math.max(props.y, props.y + props.height);
    const zero = value >= 0 ? bottom : top;
    const end = value >= 0 ? top : bottom;
    return (
      <g>
        {value !== 0 && p.superseded.map((o) => (
          <circle key={o.key} cx={cx} cy={zero + (end - zero) * (o[field].lakh / value)} r={5} fill={C.card} stroke={C.forest} strokeWidth={2} />
        ))}
        {(p.alternative || props.index === data.length - 1) && (
          <text x={cx} y={top - 8} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.alternative ? '#8a4a14' : C.forest}>
            {money(value)}{p.alternative ? ' ⚑' : ''}
          </text>
        )}
      </g>
    );
  };
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 24, right: 8, bottom: 0, left: 8 }} barGap={2}>
        <CartesianGrid vertical={false} stroke={C.line} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: C.muted }} />
        <YAxis width={62} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: C.muted }}
          tickFormatter={(v) => (v === 0 ? '0' : `${v < 0 ? '−' : ''}₹${Math.abs(v) >= 100 ? `${Math.abs(v) / 100} Cr` : `${Math.abs(v)} L`}`)} />
        <Tooltip cursor={{ fill: '#173C350D' }} content={<Tip showAlt={showAlt} />} />
        {data.filter((p) => p.missing).map((p) => (
          <ReferenceArea key={p.fy} x1={p.label} x2={p.label} fill={C.warn} fillOpacity={0.1} stroke={C.warn} strokeDasharray="4 4"
            label={{ value: 'No accounts', fontSize: 11, fill: '#8a4a14' }} />
        ))}
        <ReferenceLine y={0} stroke={C.forest} />
        <Bar dataKey={field} name="As filed" radius={[4, 4, 0, 0]} maxBarSize={38} minPointSize={3} isAnimationActive={false}>
          {data.map((p) => <Cell key={p.fy} fill={p[field] < 0 ? C.loss : p.alternative ? C.warn : colour} />)}
          <LabelList content={annotate} />
        </Bar>
        {showAlt && <Bar dataKey={altField} name="Assumed crore reading" radius={[4, 4, 0, 0]} maxBarSize={38} fill={C.alt} fillOpacity={0.35} stroke="#6d57a0" strokeDasharray="4 3" isAnimationActive={false} />}
      </BarChart>
    </ResponsiveContainer>
  );
}

const Key = ({ style, children }) => <span className="flex items-center gap-1.5"><i className={`size-3 rounded-sm ${style}`} />{children}</span>;

export default function Performance({ series }) {
  const [showAlt, setShowAlt] = useState(false);
  const hasAlt = series.some((p) => p.alternative);
  const data = series.map((p) => ({ ...p, label: fyLabel(p.fy), altRevenue: p.alternative?.revenue ?? null, altProfit: p.alternative?.profit ?? null }));
  if (!data.length) return <Section id="performance" title="Revenue and profit"><p>No yearly accounts to plot.</p></Section>;
  return (
    <Section id="performance" title="Revenue and profit" intro="Plotted exactly as filed, after unit conversion. Unusual years are left visible."
      action={hasAlt && (
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-lavender bg-card px-3 py-2 text-sm">
          <input type="checkbox" checked={showAlt} onChange={(e) => setShowAlt(e.target.checked)} className="accent-forest" />
          Compare unverified crore reading
        </label>
      )}>
      <div className="rounded-xl border border-line bg-card p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <Key style="bg-forest">Revenue</Key><Key style="bg-green">Profit</Key><Key style="bg-critical">Loss</Key>
          {hasAlt && <Key style="bg-warning">⚑ Filed, unit in doubt</Key>}
          {showAlt && <Key style="border border-dashed border-[#6d57a0] bg-lavender/40">Assumed crore reading</Key>}
          {series.some((p) => p.superseded.length) && <Key style="rounded-full border-2 border-forest">Earlier figure, since revised</Key>}
        </div>
        <p className="mb-2 text-xs text-muted sm:hidden">Swipe the chart sideways to see all years.</p>
        <div className="overflow-x-auto">
          <div className="min-w-[680px]">
            <h3 className="text-sm font-semibold">Revenue</h3>
            <Chart data={data} field="revenue" altField="altRevenue" colour={C.forest} height={280} showAlt={showAlt} />
            <h3 className="mt-6 text-sm font-semibold">Profit and loss <span className="font-normal text-muted">(own scale)</span></h3>
            <Chart data={data} field="profit" altField="altProfit" colour={C.green} height={210} showAlt={showAlt} />
          </div>
        </div>
        <details className="mt-4 border-t border-line pt-3 text-sm">
          <summary className="cursor-pointer font-medium text-green">View as a table</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="num w-full min-w-[480px] text-left">
              <thead className="label"><tr><th className="py-1">Year</th><th>Revenue</th><th>Profit</th><th>Basis</th></tr></thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.fy} className="border-t border-line">
                    <td className="py-2">{p.label}</td><td>{money(p.revenue)}</td><td>{money(p.profit)}</td>
                    <td>{p.missing ? 'Missing' : p.alternative ? <Badge tone="Medium">As filed, unit in doubt</Badge> : p.superseded.length ? 'Revised filing' : 'Filed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </Section>
  );
}
