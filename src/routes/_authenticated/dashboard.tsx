import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CloudSun, Plus } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, XAxis } from 'recharts';
import { toast } from 'sonner';
import hero from '@/assets/hero-branch.jpg.asset.json';
import { collectionQuery, completeTask, today, type Task } from '@/lib/plant-data';
import { fetchWeather, weatherTip, type Weather } from '@/lib/weather';
import { taskStatus, displayTemperature } from '@/lib/care';
import { Button } from '@/components/ui/button';
import { Empty, meta, Panel, PlantCard, Ring } from '@/components/app/primitives';
import { PlantForm } from '@/components/app/plant-form';

export const Route = createFileRoute('/_authenticated/dashboard')({ head: () => meta('Dashboard', 'Your personal plant universe at a glance.'), component: Dashboard });
const FILTERS = ['All Plants', 'Indoor', 'Outdoor', 'Flowering', 'Healthy', 'Needs Attention', 'Recently Added'];

function Dashboard() {
  const { data, isLoading } = useQuery(collectionQuery);
  const qc = useQueryClient();
  const [filter, setFilter] = useState('All Plants');
  const [weather, setWeather] = useState<Weather | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const plants = (data?.plants ?? []).filter((p) => !p.archived);
  const tasks = data?.tasks ?? [];
  useEffect(() => { const s = data?.settings; if (s?.latitude && s.longitude) fetchWeather(Number(s.latitude), Number(s.longitude)).then(setWeather).catch(() => setWeather(null)); }, [data?.settings]);
  const shown = plants.filter((p) => filter === 'All Plants' || (filter === 'Indoor' && p.environment === 'indoor') || (filter === 'Outdoor' && p.environment === 'outdoor') || (filter === 'Flowering' && p.flowering) || (filter === 'Healthy' && p.health === 'healthy') || (filter === 'Needs Attention' && p.health === 'attention') || (filter === 'Recently Added' && Date.now() - new Date(p.created_at).getTime() < 14 * 864e5));
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const iso = d.toISOString().slice(0, 10); return { day: d.toLocaleDateString(undefined, { weekday: 'short' }), done: tasks.filter((t) => t.completed_at?.slice(0, 10) === iso).length }; }), [tasks]);
  const done7 = week.reduce((a, b) => a + b.done, 0);
  const pending = tasks.filter((t) => !t.completed_at);
  const rate = tasks.length ? Math.round((tasks.filter((t) => t.completed_at).length / tasks.length) * 100) : 0;
  const todays = pending.filter((t) => taskStatus(t.due_date, false) !== 'upcoming');
  const count = (h: string) => plants.filter((p) => p.health === h).length;
  async function done(t: Task) { try { await completeTask(t); await qc.invalidateQueries({ queryKey: ['collection'] }); toast.success('Logged to plant history'); } catch (e) { toast.error((e as Error).message); } }
  return (
    <div>
      <section className="relative mx-3 -mt-16 overflow-hidden rounded-b-[2.5rem] bg-hero pt-24 text-paper-foreground md:mx-6 md:min-h-[720px]">
        <img src={hero.url} alt="Moss-covered branch with ferns and white flowers" className="pointer-events-none absolute left-1/2 top-72 w-[1000px] max-w-none -translate-x-1/2 mix-blend-multiply md:top-64" />
        <div className="relative z-10 mx-auto grid max-w-[1500px] gap-6 px-5 pb-10 md:px-10 lg:grid-cols-[1fr_1fr]">
          <div className="pt-6">
            <span className="glass-light inline-block rounded-full px-4 py-1.5 text-xs">AI-Powered Plant Care</span>
            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.05] md:text-6xl">YOUR PERSONAL<br />PLANT UNIVERSE</h1>
            <div className="glass mt-10 max-w-md rounded-3xl p-5 text-foreground md:mt-56">
              <div className="mb-3 flex justify-between"><h3 className="text-sm">Care activity</h3><span className="text-xs text-muted-foreground">{done7} done this week</span></div>
              <div className="h-28"><ResponsiveContainer><AreaChart data={week}><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--lime)" stopOpacity={0.6} /><stop offset="1" stopColor="var(--lime)" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="day" tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} axisLine={false} tickLine={false} /><Area type="monotone" dataKey="done" stroke="var(--lime)" fill="url(#g)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
            </div>
          </div>
          <div className="grid content-start gap-4 sm:grid-cols-2 lg:pt-6">
            <div className="glass rounded-3xl p-5 text-foreground sm:col-span-2">
              <div className="flex justify-between"><h3 className="text-sm">Collection overview</h3><Link to="/plants" aria-label="Open plants"><ArrowUpRight className="size-4" /></Link></div>
              <div className="mt-4 grid grid-cols-4 gap-3">{[['Total', plants.length], ['Healthy', count('healthy')], ['Attention', count('attention')], ['Unassessed', count('unassessed')]].map(([l, v]) => <div key={l}><p className="font-display text-3xl">{v}</p><p className="text-[10px] text-muted-foreground">{l}</p></div>)}</div>
              <div className="mt-4 flex overflow-hidden rounded-full bg-secondary text-[10px]"><span className="bg-ink px-4 py-2">Indoor {plants.filter((p) => p.environment === 'indoor').length}</span><span className="flex-1 bg-lime px-4 py-2 text-right text-lime-foreground">Outdoor {plants.filter((p) => p.environment === 'outdoor').length}</span></div>
            </div>
            <div className="glass rounded-3xl p-5 text-foreground"><h3 className="text-sm">Care index</h3><div className="mt-3 flex items-center gap-4"><Ring value={rate} label="complete" /><div className="text-xs text-muted-foreground"><p>{tasks.length - pending.length} completed</p><p>{pending.length} pending</p></div></div></div>
            <div className="glass rounded-3xl p-5 text-foreground"><div className="flex justify-between"><h3 className="text-sm">Conditions</h3><CloudSun className="size-4 text-lime" /></div>{weather ? <><p className="mt-3 font-display text-3xl">{displayTemperature(weather.temp,data?.settings?.temp_unit ?? 'C')}</p><p className="text-xs text-muted-foreground">{weather.label} · {weather.humidity}% humidity</p><p className="mt-2 text-[11px]">{weatherTip(weather)}</p></> : <p className="mt-3 text-xs text-muted-foreground">Set your city in <Link to="/settings" className="text-lime">Settings</Link> for local weather.</p>}</div>
            <div className="glass rounded-3xl p-5 text-foreground sm:col-span-2"><h3 className="mb-3 text-sm">Upcoming care</h3>{pending.length === 0 ? <p className="text-xs text-muted-foreground">No care tasks scheduled.</p> : <div className="flex flex-wrap gap-2">{['soil_check', 'fertilizing', 'pest_inspection', 'repotting'].map((ty) => <span key={ty} className="rounded-full bg-secondary px-3 py-1.5 text-[11px] capitalize">{ty.replace('_', ' ')} · {pending.filter((t) => t.type === ty).length}</span>)}</div>}</div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1500px] px-4 py-10 md:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {FILTERS.map((x) => <button key={x} onClick={() => setFilter(x)} className={`rounded-full border px-4 py-2 text-xs ${filter === x ? 'border-lime bg-lime text-lime-foreground' : 'border-border text-muted-foreground hover:text-foreground'}`}>{x}</button>)}
          <div className="ml-auto flex gap-2"><Button variant="glass" size="icon" aria-label="Scroll left" onClick={() => rail.current?.scrollBy({ left: -340, behavior: 'smooth' })}><ArrowLeft /></Button><Button variant="glass" size="icon" aria-label="Scroll right" onClick={() => rail.current?.scrollBy({ left: 340, behavior: 'smooth' })}><ArrowRight /></Button></div>
        </div>
        {isLoading ? <div className="h-72 animate-pulse rounded-3xl bg-card" /> : shown.length === 0 ? <Panel><Empty title="Your collection starts here">Add your first plant to unlock schedules and insights.<div className="mt-4"><PlantForm locations={data?.settings?.locations ?? []} trigger={<Button><Plus />Add plant</Button>} /></div></Empty></Panel> :
          <div ref={rail} className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">{shown.map((p) => <div key={p.id} className="w-72 shrink-0 snap-start"><PlantCard plant={p} /></div>)}</div>}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <Panel title="Today's care">{todays.length === 0 ? <p className="text-sm text-muted-foreground">Nothing due today.</p> : todays.slice(0, 6).map((t) => <div key={t.id} className="mb-2 flex items-center justify-between rounded-2xl bg-secondary p-3"><div><p className="text-sm">{t.title}</p><p className="text-xs text-muted-foreground">{plants.find((p) => p.id === t.plant_id)?.nickname} · {t.due_date < today() ? 'Overdue' : 'Today'}</p></div><Button size="icon" aria-label="Complete" onClick={() => done(t)}><Check /></Button></div>)}</Panel>
          <Panel title="Needs attention">{plants.filter((p) => p.health === 'attention').length === 0 ? <p className="text-sm text-muted-foreground">No plants flagged.</p> : plants.filter((p) => p.health === 'attention').map((p) => <Link key={p.id} to="/plants/$id" params={{ id: p.id }} className="mb-2 block rounded-2xl bg-secondary p-3 text-sm">{p.nickname}</Link>)}</Panel>
          <Panel title="Recent scans">{(data?.scans ?? []).length === 0 ? <p className="text-sm text-muted-foreground">No scans yet. <Link to="/scanner" className="text-lime">Open the scanner</Link></p> : data?.scans.slice(0, 4).map((s) => { const r = s.result as { common_name?: string; summary?: string }; return <div key={s.id} className="mb-2 rounded-2xl bg-secondary p-3"><p className="text-sm">{r.common_name}</p><p className="line-clamp-1 text-xs text-muted-foreground">{r.summary}</p></div>; })}</Panel>
        </div>
      </section>
    </div>
  );
}
