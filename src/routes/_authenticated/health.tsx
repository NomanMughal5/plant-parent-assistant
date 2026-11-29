import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Pie, PieChart, ResponsiveContainer, Cell } from 'recharts';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { collectionQuery } from '@/lib/plant-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heading, meta, Panel } from '@/components/app/primitives';
export const Route = createFileRoute('/_authenticated/health')({ head: () => meta('Health Center', 'Monitor issues, treatments and recovery.'), component: Health });
const COLORS: Record<string, string> = { healthy: 'var(--lime)', monitoring: 'var(--amber)', attention: 'var(--rose)', unassessed: 'var(--stone)' };
function Health() {
  const { data } = useQuery(collectionQuery); const qc = useQueryClient();
  const [n, setN] = useState({ title: '', plant_id: '', treatment: '', recheck_on: '' });
  const plants = data?.plants.filter((p) => !p.archived) ?? [];
  const dist = Object.keys(COLORS).map((k) => ({ name: k, value: plants.filter((p) => p.health === k).length }));
  const refresh = () => qc.invalidateQueries({ queryKey: ['collection'] });
  async function add() { if (!n.title || !n.plant_id) { toast.error('Pick a plant and describe the issue'); return; } const { error } = await supabase.from('health_issues').insert({ ...n, recheck_on: n.recheck_on || null }); if (error) { toast.error(error.message); return; } await supabase.from('plants').update({ health: 'attention' }).eq('id', n.plant_id); setN({ title: '', plant_id: '', treatment: '', recheck_on: '' }); refresh(); }
  async function note(id: string, prev: string | null) { const t = prompt('Progress update'); if (!t) return; await supabase.from('health_issues').update({ notes: `${prev ? prev + '\n' : ''}${new Date().toLocaleDateString()}: ${t}` }).eq('id', id); refresh(); }
  async function resolve(id: string, plantId: string | null) { await supabase.from('health_issues').update({ status: 'resolved' }).eq('id', id); if (plantId) await supabase.from('plants').update({ health: 'monitoring' }).eq('id', plantId); refresh(); }
  const name = (id: string | null) => plants.find((p) => p.id === id)?.nickname ?? '—';
  const issues = data?.issues ?? [];
  return <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-8">
    <Heading eyebrow="Diagnostics" title="Health Center" />
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="Health distribution"><div className="h-44">{plants.length ? <ResponsiveContainer><PieChart><Pie data={dist} dataKey="value" innerRadius={50} outerRadius={75} stroke="none">{dist.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}</Pie></PieChart></ResponsiveContainer> : <p className="text-sm text-muted-foreground">No plants yet.</p>}</div><div className="grid grid-cols-2 gap-2 text-xs">{dist.map((d) => <p key={d.name} className="flex items-center gap-2 capitalize"><span className="size-2 rounded-full" style={{ background: COLORS[d.name] }} />{d.name} {d.value}</p>)}</div></Panel>
      <Panel title="Recent scans" className="lg:col-span-2">{(data?.scans ?? []).slice(0, 5).map((s) => { const r = s.result as { common_name: string; summary: string; health: string }; return <div key={s.id} className="mb-2 rounded-2xl bg-secondary p-3 text-sm"><p>{r.common_name} <span className="text-xs capitalize" style={{ color: COLORS[r.health] }}>· {r.health}</span></p><p className="text-xs text-muted-foreground">{r.summary}</p></div>; })}{!data?.scans.length && <p className="text-sm text-muted-foreground">No scans. <Link to="/scanner" className="text-lime">Scan a plant</Link></p>}</Panel>
      <Panel title="Active treatments" className="lg:col-span-2">{issues.filter((i) => i.status === 'active').map((i) => <div key={i.id} className="mb-3 rounded-2xl bg-secondary p-4 text-sm"><div className="flex flex-wrap justify-between gap-2"><p>{i.title} · <span className="text-muted-foreground">{name(i.plant_id)}</span></p><span className="text-xs text-amber">{i.recheck_on ? `Recheck ${i.recheck_on}` : 'No recheck date'}</span></div>{i.treatment && <p className="mt-1 text-xs">Treatment: {i.treatment}</p>}{i.notes && <p className="mt-2 whitespace-pre-line text-xs text-muted-foreground">{i.notes}</p>}<div className="mt-3 flex gap-2"><Button size="sm" variant="glass" onClick={() => note(i.id, i.notes)}>Add progress</Button><Button size="sm" onClick={() => resolve(i.id, i.plant_id)}>Mark recovered</Button></div></div>)}{!issues.some((i) => i.status === 'active') && <p className="text-sm text-muted-foreground">No active health concerns.</p>}</Panel>
      <Panel title="Log a concern"><div className="space-y-2"><select className="h-10 w-full rounded-full border border-input bg-secondary px-4 text-xs" value={n.plant_id} onChange={(e) => setN({ ...n, plant_id: e.target.value })}><option value="">Choose plant</option>{plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}</select><Input placeholder="Symptom, e.g. yellowing lower leaves" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} /><Input placeholder="Treatment plan" value={n.treatment} onChange={(e) => setN({ ...n, treatment: e.target.value })} /><Input type="date" value={n.recheck_on} onChange={(e) => setN({ ...n, recheck_on: e.target.value })} aria-label="Recheck date" /><Button className="w-full" onClick={add}><Plus />Add record</Button></div></Panel>
    </div>
  </div>;
}
