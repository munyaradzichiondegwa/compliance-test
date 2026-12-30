import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

type Row = { id: string; name: string; type: string; province: string; score: number | null };
const avg = (r: Row[]) => { const s = r.filter((x) => x.score != null); return s.length ? Math.round(s.reduce((t, x) => t + x.score!, 0) / s.length) : null; };
const tone = (v: number | null) => v == null ? 'bg-line text-ink' : v >= 75 ? 'bg-[#2F7A4D] text-white' : v >= 50 ? 'bg-[#E7A23B] text-ink' : 'bg-[#B3402F] text-white';

export default function HeatMap() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [sel, setSel] = useState<Row[]>([]);
  useEffect(() => { api.get('/dashboard/heatmap').then(setRows).catch(() => setError(true)); }, []);
  if (error) return <div role="alert" className="card p-5 mb-6">The heat map could not be loaded.</div>;
  if (!rows) return null;
  const types = [...new Set(rows.map((r) => r.type))].sort();
  return (
    <section className="card p-5 mb-6" aria-label="Compliance heat map">
      <h2 className="font-display font-semibold">Compliance heat map</h2>
      <p className="text-xs text-slate mb-3">Average of each institution’s latest closed score. Green 75+, amber 50–74, red below 50, grey not assessed. Select a cell to list institutions.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-separate border-spacing-1">
          <thead><tr><th className="text-left">Province</th>{types.map((t) => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{[...new Set(rows.map((r) => r.province))].sort().map((p) => (
            <tr key={p}><th className="text-left font-medium">{p}</th>{types.map((t) => {
              const c = rows.filter((r) => r.province === p && r.type === t);
              const v = avg(c);
              return <td key={t}>{c.length > 0 && <button onClick={() => setSel(c)} aria-label={`${p}, ${t}: ${v ?? 'not assessed'}, ${c.length} institutions`} className={`w-full rounded py-2 ${tone(v)}`}>{v ?? '–'} ({c.length})</button>}</td>;
            })}</tr>))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 text-sm">{sel.map((r) => <li key={r.id}><Link className="underline" to={`/app/institutions/${r.id}`}>{r.name}</Link>: {r.score == null ? 'not assessed' : Math.round(r.score)}</li>)}</ul>
    </section>
  );
}
