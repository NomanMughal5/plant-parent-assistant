import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Check, Clock, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { collectionQuery, completeTask, dayAfter, today, type Task } from '@/lib/plant-data';
import { taskStatus } from '@/lib/care';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heading, meta, Panel } from '@/components/app/primitives';
export const Route = createFileRoute('/_authenticated/tasks')({ head: () => meta('Care Tasks', 'Daily, weekly and monthly plant care.'), component: Tasks });
const TYPES = ['soil_check', 'watering', 'fertilizing', 'pruning', 'repotting', 'pest_inspection', 'cleaning', 'rotate', 'health_scan', 'growth', 'photo', 'custom'];
const sel = 'h-10 rounded-full border border-input bg-secondary px-4 text-xs';
function Tasks() {
  const { data } = useQuery(collectionQuery); const qc = useQueryClient();
  const [tab, setTab] = useState<'today' | 'upcoming' | 'overdue' | 'done'>('today');
  const [plant, setPlant] = useState(''); const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [n, setN] = useState({ title: '', type: 'custom', plant_id: '', due_date: today(), priority: 'normal', recurrence_days: '' });
  const refresh = () => qc.invalidateQueries({ queryKey: ['collection'] });
  const all = (data?.tasks ?? []).filter((t) => !plant || t.plant_id === plant);
  const list = all.filter((t) => taskStatus(t.due_date, !!t.completed_at) === tab);
  const name = (id: string | null) => data?.plants.find((p) => p.id === id)?.nickname ?? 'General';
  async function upd(t: Task, v: Partial<Task>) { const { error } = await supabase.from('tasks').update(v).eq('id', t.id); if (error) toast.error(error.message); refresh(); }
  async function add() { if (!n.title) { toast.error('Name the task'); return; } const { error } = await supabase.from('tasks').insert({ ...n, plant_id: n.plant_id || null, recurrence_days: n.recurrence_days ? Number(n.recurrence_days) : null }); if (error) { toast.error(error.message); return; } setN({ ...n, title: '' }); refresh(); toast.success('Task added'); }
  const days = view === 'day' ? 1 : view === 'week' ? 7 : 30;
  const cal = Array.from({ length: days }, (_, i) => dayAfter(i));
  return <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-8">
    <Heading eyebrow="Care rhythm" title="Care Tasks"><select className={sel} value={plant} onChange={(e) => setPlant(e.target.value)}><option value="">All plants</option>{data?.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}</select></Heading>
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <Panel>
        <div className="mb-4 flex flex-wrap gap-2">{(['today', 'upcoming', 'overdue', 'done'] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-xs capitalize ${tab === t ? 'bg-lime text-lime-foreground' : 'bg-secondary text-muted-foreground'}`}>{t} · {all.filter((x) => taskStatus(x.due_date, !!x.completed_at) === t).length}</button>)}</div>
        {list.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">No {tab} tasks.</p> : list.map((t) => <div key={t.id} className="mb-2 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary p-3">
          <span className={`size-2 rounded-full ${t.priority === 'high' ? 'bg-rose' : t.priority === 'low' ? 'bg-stone' : 'bg-amber'}`} />
          <div className="min-w-40 flex-1"><p className="text-sm">{t.title}</p><p className="text-xs text-muted-foreground">{name(t.plant_id)} · {t.due_date}{t.recurrence_days ? ` · every ${t.recurrence_days}d` : ''}</p></div>
          {!t.completed_at && <><Input type="date" value={t.due_date} onChange={(e) => upd(t, { due_date: e.target.value })} className="h-8 w-36 rounded-full text-xs" aria-label="Reschedule" /><Button size="icon" variant="glass" aria-label="Snooze a day" onClick={() => upd(t, { due_date: dayAfter(1) })}><Clock /></Button><Button size="icon" aria-label="Complete" onClick={async () => { await completeTask(t); refresh(); toast.success('Completed & logged'); }}><Check /></Button></>}
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={async () => { await supabase.from('tasks').delete().eq('id', t.id); refresh(); }}><Trash2 /></Button>
        </div>)}
      </Panel>
      <Panel title="New task">
        <div className="space-y-2"><Input placeholder="e.g. Check soil moisture" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-2"><select className={sel} value={n.type} onChange={(e) => setN({ ...n, type: e.target.value })}>{TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}</select><select className={sel} value={n.plant_id} onChange={(e) => setN({ ...n, plant_id: e.target.value })}><option value="">General</option>{data?.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}</select>
            <Input type="date" value={n.due_date} onChange={(e) => setN({ ...n, due_date: e.target.value })} /><select className={sel} value={n.priority} onChange={(e) => setN({ ...n, priority: e.target.value })}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></div>
          <Input type="number" min={1} placeholder="Repeat every N days (optional)" value={n.recurrence_days} onChange={(e) => setN({ ...n, recurrence_days: e.target.value })} />
          <Button className="w-full" onClick={add}><Plus />Add task</Button>
          <p className="text-[11px] text-muted-foreground">Watering reminders appear as soil checks — water only when the soil is dry for that species.</p></div>
      </Panel>
    </div>
    <Panel title="Calendar" className="mt-5" action={<div className="flex gap-1">{(['day', 'week', 'month'] as const).map((v) => <button key={v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 text-xs capitalize ${view === v ? 'bg-lime text-lime-foreground' : 'bg-secondary'}`}>{v}</button>)}</div>}>
      <div className={`grid gap-2 ${view === 'day' ? '' : 'grid-cols-2 md:grid-cols-7'}`}>{cal.map((d) => <div key={d} className={`min-h-24 rounded-2xl p-3 ${d === today() ? 'bg-lime/15 ring-1 ring-lime' : 'bg-secondary'}`}><p className="text-xs text-muted-foreground">{new Date(d + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</p>{all.filter((t) => t.due_date === d && !t.completed_at).map((t) => <p key={t.id} className="mt-1 truncate text-[11px]">• {t.title}</p>)}</div>)}</div>
    </Panel>
  </div>;
}
