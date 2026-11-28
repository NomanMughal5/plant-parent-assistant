import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { collectionQuery, today } from '@/lib/plant-data';
import { Heading, meta, Panel, Ring } from '@/components/app/primitives';
export const Route = createFileRoute('/_authenticated/analytics')({ head: () => meta('Analytics', 'Trends from your recorded plant care.'), component: Analytics });
const ax = { tick: { fill: 'var(--muted-foreground)', fontSize: 10 }, axisLine: false, tickLine: false };
const tip = { contentStyle: { background: 'var(--ink-2)', border: 'none', borderRadius: 12 } };
function Analytics() {
  const { data } = useQuery(collectionQuery);
  const [months, setMonths] = useState(6); const [plant, setPlant] = useState('');
  const keys = Array.from({ length: months }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - months + 1 + i); return d.toISOString().slice(0, 7); });
  const acts = (data?.activities ?? []).filter((a) => !plant || a.plant_id === plant);
  const monthly = keys.map((k) => ({ m: k.slice(5), watering: acts.filter((a) => a.created_at.startsWith(k) && ['watering', 'soil_check'].includes(a.type)).length, fertilizing: acts.filter((a) => a.created_at.startsWith(k) && a.type === 'fertilizing').length, scans: (data?.scans ?? []).filter((s) => s.created_at.startsWith(k)).length, added: (data?.plants ?? []).filter((p) => p.created_at.startsWith(k)).length }));
  const tasks = (data?.tasks ?? []).filter((t) => !plant || t.plant_id === plant);
  const rate = tasks.length ? Math.round(tasks.filter((t) => t.completed_at).length / tasks.length * 100) : 0;
  const growth = (data?.entries ?? []).filter((g) => g.height_cm != null && (!plant || g.plant_id === plant)).map((g) => ({ d: g.recorded_on, h: Number(g.height_cm) }));
  const overdue = tasks.filter((t) => !t.completed_at && t.due_date < today()).length;
  const resolved = (data?.issues ?? []).filter((i) => i.status === 'resolved').length;
  return <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-8">
    <Heading eyebrow="Only recorded data" title="Analytics"><div className="flex gap-2"><select className="h-10 rounded-full border border-input bg-secondary px-4 text-xs" value={plant} onChange={(e) => setPlant(e.target.value)}><option value="">All plants</option>{data?.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}</select><select className="h-10 rounded-full border border-input bg-secondary px-4 text-xs" value={months} onChange={(e) => setMonths(Number(e.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={12}>12 months</option></select></div></Heading>
    <div className="grid gap-4 md:grid-cols-4">{[['Plants', data?.plants.length ?? 0], ['Scans', data?.scans.length ?? 0], ['Overdue', overdue], ['Recovered issues', resolved]].map(([l, v]) => <Panel key={l as string}><p className="text-xs text-muted-foreground">{l}</p><p className="font-display text-4xl">{v}</p></Panel>)}</div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Panel title="Task completion"><div className="flex justify-center py-4"><Ring value={rate} size={140} label="completed" /></div></Panel>
      <Panel title="Watering & fertilizing" className="lg:col-span-2"><div className="h-56"><ResponsiveContainer><BarChart data={monthly}><XAxis dataKey="m" {...ax} /><YAxis allowDecimals={false} {...ax} /><Tooltip {...tip} /><Bar dataKey="watering" fill="var(--lime)" radius={6} /><Bar dataKey="fertilizing" fill="var(--botanic)" radius={6} /></BarChart></ResponsiveContainer></div></Panel>
      <Panel title="Growth (height cm)" className="lg:col-span-2">{growth.length ? <div className="h-56"><ResponsiveContainer><LineChart data={growth}><XAxis dataKey="d" {...ax} /><YAxis {...ax} /><Tooltip {...tip} /><Line dataKey="h" stroke="var(--lime)" strokeWidth={2} /></LineChart></ResponsiveContainer></div> : <p className="text-sm text-muted-foreground">No height measurements recorded.</p>}</Panel>
      <Panel title="Scans & plants added"><div className="h-56"><ResponsiveContainer><LineChart data={monthly}><XAxis dataKey="m" {...ax} /><YAxis allowDecimals={false} {...ax} /><Tooltip {...tip} /><Line dataKey="scans" stroke="var(--amber)" /><Line dataKey="added" stroke="var(--lime)" /></LineChart></ResponsiveContainer></div></Panel>
    </div>
  </div>;
}
