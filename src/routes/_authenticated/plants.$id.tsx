import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Camera, Droplets, Pencil, Ruler, ScanLine, Sun, Thermometer, Wind } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { collectionQuery, logActivity, uploadPhoto } from '@/lib/plant-data';
import { findSpecies } from '@/lib/species';
import { fileToDataUrl } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Photo, meta } from '@/components/app/primitives';
import { PlantForm } from '@/components/app/plant-form';
import grass from '@/assets/grass.jpg.asset.json';
import {displayHeight} from '@/lib/care';

export const Route = createFileRoute('/_authenticated/plants/$id')({ head: () => meta('Plant profile', 'Botanical analysis, care and growth history.'), component: PlantPage });

function PlantPage() {
  const { id } = Route.useParams();
  const { data } = useQuery(collectionQuery);
  const qc = useQueryClient();
  const plant = data?.plants.find((p) => p.id === id);
  const growth = (data?.entries ?? []).filter((g) => g.plant_id === id);
  const photos = [plant?.photo_url, ...growth.map((g) => g.photo_url)].filter(Boolean) as string[];
  const [active, setActive] = useState(0);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  if (!data) return <div className="mx-auto mt-10 h-96 max-w-6xl animate-pulse rounded-4xl bg-card" />;
  if (!plant) return <div className="p-10 text-center">Plant not found. <Link to="/plants" className="text-lime">Back to plants</Link></div>;
  const sp = findSpecies(plant.scientific_name) ?? findSpecies(plant.common_name);
  const scan = data.scans.find((s) => s.plant_id === id);
  const sr = scan?.result as undefined | { summary: string; observations: string[]; possible_causes: string[]; actions: string[]; confidence: number | null };
  const acts = data.activities.filter((a) => a.plant_id === id);
  const upcoming = data.tasks.filter((t) => t.plant_id === id && !t.completed_at).slice(0, 5);
  const cutoff = Date.now() - { week: 7, month: 31, year: 366 }[period] * 864e5;
  const chart = growth.filter((g) => g.height_cm != null && new Date(g.recorded_on).getTime() >= cutoff).map((g) => ({ d: g.recorded_on.slice(5), h: Number(g.height_cm) }));
  const refresh = () => qc.invalidateQueries({ queryKey: ['collection'] });
  async function quick(type: string, note: string) { await logActivity(id, type, note); if (type === 'watering') await supabase.from('plants').update({ last_watered: new Date().toISOString().slice(0, 10) }).eq('id', id); refresh(); toast.success(note); }
  async function growthLog() { const h = prompt('Height in cm'); if (!h) return; const { error } = await supabase.from('growth_entries').insert({ plant_id: id, height_cm: Number(h) }); if (error) { toast.error(error.message); return; } await logActivity(id, 'growth', `Height recorded: ${h} cm`); refresh(); }
  async function addPhoto(file?: File) { if (!file) return; try { const path = await uploadPhoto(await fileToDataUrl(file)); await supabase.from('growth_entries').insert({ plant_id: id, photo_url: path, note: 'Progress photo' }); await logActivity(id, 'photo', 'Progress photo added'); refresh(); } catch (e) { toast.error((e as Error).message); } }
  const main = photos[active];
  return (
    <div className="surface-light relative -mt-20 min-h-screen overflow-hidden bg-paper pt-24">
      <img src={grass.url} alt="" className="pointer-events-none absolute inset-x-0 bottom-0 w-full mix-blend-multiply" />
      <div className="relative mx-auto grid max-w-[1500px] gap-6 px-4 pb-48 md:px-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative min-h-[600px]">
          <div className="absolute left-0 top-28 z-10 flex flex-col gap-3">
            {photos.slice(0, 5).map((p, i) => <button key={p + i} onClick={() => setActive(i)} className={`size-16 overflow-hidden rounded-2xl glass-light ${i === active ? 'ring-2 ring-botanic' : ''}`}><Photo src={p} alt="" className="size-full object-cover" /></button>)}
            <label className="flex size-16 cursor-pointer flex-col items-center justify-center rounded-2xl glass-light text-[10px]"><Camera className="size-4" />Add<input type="file" accept="image/*" className="hidden" onChange={(e) => addPhoto(e.target.files?.[0])} /></label>
          </div>
          <div className="text-center"><h1 className="font-display text-5xl md:text-6xl">{plant.common_name ?? plant.nickname}</h1><p className="mt-2 italic text-muted-foreground">{plant.scientific_name ?? 'Species not recorded'} · “{plant.nickname}”</p></div>
          <div className="relative mx-auto mt-6 h-[480px] max-w-md">
            <div className="absolute inset-12 rounded-full border border-botanic/40" /><div className="absolute inset-12 animate-ring-pulse rounded-full border border-botanic" />
            {main ? <Photo src={main} alt={plant.nickname} className="relative mx-auto h-full rounded-4xl object-contain mix-blend-multiply" /> : <div className="relative flex h-full items-center justify-center text-sm text-muted-foreground">No plant photo recorded</div>}
            <div className="absolute inset-x-10 h-px animate-scan-line bg-botanic shadow-lime" />
            {sr?.observations.slice(0, 2).map((o, i) => <div key={o} className={`glass-light absolute max-w-44 rounded-2xl p-3 text-[11px] ${i ? 'right-0 top-1/2' : 'left-4 top-1/3'}`}>{o}</div>)}
          </div>
          <div className="mx-auto mt-3 w-fit rounded-full glass-light px-5 py-2 text-xs">{scan ? `Last scanned ${new Date(scan.created_at).toLocaleDateString()}` : 'Not scanned yet'}</div>
        </div>
        <div className="grid content-start gap-4 md:grid-cols-[1.3fr_1fr]">
          <section className="glass-light rounded-3xl p-5"><div className="mb-4 flex justify-between"><h3>Plant health</h3><span className="rounded-full bg-ink px-3 py-1 text-[10px] capitalize text-foreground">{plant.health}</span></div><div className="grid grid-cols-2 gap-2 text-xs">{[[Droplets, 'Watering', plant.last_watered ? `Last ${plant.last_watered}` : 'Not recorded'], [Sun, 'Light', plant.sunlight ?? sp?.light ?? '—'], [Wind, 'Humidity', sp?.humidity ?? '—'], [Thermometer, 'Temperature', sp?.temperature ?? '—']].map(([I, l, v]) => { const Icon = I as typeof Sun; return <div key={l as string} className="rounded-2xl border border-border p-3"><Icon className="mb-2 size-4 text-botanic" /><p className="text-muted-foreground">{l as string}</p><p className="font-medium">{v as string}</p></div>; })}</div><p className="mt-3 text-[11px] text-muted-foreground">Fertilizing: {sp?.fertilizing ?? 'Not recorded'}</p></section>
          <section className="rounded-3xl bg-lime p-5 text-lime-foreground"><div className="flex justify-between"><h3>Growth</h3><select value={period} onChange={(e) => setPeriod(e.target.value as 'month')} className="bg-transparent text-xs"><option value="week">Week</option><option value="month">Month</option><option value="year">Year</option></select></div>{chart.length ? <><p className="mt-2 font-display text-3xl">{displayHeight(chart.at(-1)?.h ?? 0,data.settings?.length_unit ?? 'cm')}</p><div className="h-28"><ResponsiveContainer><AreaChart data={chart}><XAxis dataKey="d" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip /><Area dataKey="h" stroke="var(--ink)" fill="var(--ink)" fillOpacity={0.12} /></AreaChart></ResponsiveContainer></div></> : <p className="mt-6 text-sm">No height recorded in this period.</p>}</section>
          <section className="rounded-3xl bg-ink-3 p-5 text-foreground md:col-span-2" style={{ color: 'var(--color-paper)' }}><div className="flex justify-between"><h3>Smart analysis</h3><Button asChild size="sm"><Link to="/scanner"><ScanLine />Scan again</Link></Button></div>{sr ? <div className="mt-3 grid gap-3 text-xs md:grid-cols-3"><div><p className="mb-1 text-lime">Observed</p>{sr.observations.map((x) => <p key={x}>• {x}</p>)}</div><div><p className="mb-1 text-amber">Possible causes</p>{sr.possible_causes.map((x) => <p key={x}>• {x}</p>)}</div><div><p className="mb-1 text-lime">Next actions</p>{sr.actions.map((x) => <p key={x}>• {x}</p>)}</div>{sr.confidence != null && <p className="opacity-60">AI confidence {Math.round(sr.confidence * 100)}% — not a guaranteed diagnosis.</p>}</div> : <p className="mt-3 text-sm opacity-70">Run a health scan to see an analysis here.</p>}</section>
          <section className="glass-light rounded-3xl p-5"><h3 className="mb-3">Upcoming care</h3>{upcoming.length ? upcoming.map((t) => <p key={t.id} className="flex justify-between border-b border-border py-2 text-xs last:border-0"><span>{t.title}</span><span className="text-muted-foreground">{t.due_date}</span></p>) : <p className="text-xs text-muted-foreground">Nothing scheduled.</p>}</section>
          <section className="glass-light rounded-3xl p-5 text-xs"><h3 className="mb-3 text-base">Environment</h3><p>Temperature: {sp?.temperature ?? '—'}</p><p>Humidity: {sp?.humidity ?? '—'}</p><p>Light: {sp?.light ?? '—'}</p><p>Soil: {plant.soil_type ?? sp?.soil ?? '—'}</p><p>Drainage: {plant.drainage ? 'Yes' : 'No'}</p></section>
          <section className="glass-light rounded-3xl p-5 md:col-span-2"><h3 className="mb-3">Recent updates</h3>{acts.slice(0, 6).map((a) => <div key={a.id} className="flex items-center justify-between border-b border-border py-2 text-xs last:border-0"><span>{a.note}</span><span className="rounded-full bg-ink px-3 py-1 capitalize text-foreground">{a.type.replace('_', ' ')}</span><span className="text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</span></div>)}</section>
          <div className="flex flex-wrap gap-2 md:col-span-2"><Button onClick={() => quick('watering', 'Plant watered')}><Droplets />Log watering</Button><Button variant="light" onClick={growthLog}><Ruler />Record growth</Button><Button variant="light" asChild><Link to="/scanner"><ScanLine />Scan health</Link></Button><PlantForm plant={plant} locations={data.settings?.locations ?? []} trigger={<Button variant="light"><Pencil />Edit</Button>} /></div>
        </div>
        <Tabs defaultValue="overview" className="lg:col-span-2">
          <TabsList className="glass-light h-auto flex-wrap rounded-full">{['overview', 'care', 'health', 'growth', 'photos', 'activity', 'botany'].map((t) => <TabsTrigger key={t} value={t} className="rounded-full capitalize">{t}</TabsTrigger>)}</TabsList>
          <div className="glass-light mt-3 rounded-3xl p-6 text-sm">
            <TabsContent value="overview">{plant.notes || sp?.description || 'No notes yet.'}</TabsContent>
            <TabsContent value="care">{sp ? <div className="grid gap-2 md:grid-cols-2"><p>Watering: {sp.watering}</p><p>Pruning: {sp.pruning}</p><p>Repotting: {sp.repotting}</p><p>Seasonal: {sp.seasonal}</p></div> : 'Species care sheet not found in the library.'}</TabsContent>
            <TabsContent value="health">{data.issues.filter((i) => i.plant_id === id).map((i) => <p key={i.id}>{i.title} · {i.status}</p>)}{sr?.summary}</TabsContent>
            <TabsContent value="growth">{growth.map((g) => <p key={g.id}>{g.recorded_on}: {g.height_cm ? `${g.height_cm} cm` : ''} {g.leaf_count ? `${g.leaf_count} leaves` : ''} {g.note}</p>)}</TabsContent>
            <TabsContent value="photos"><div className="grid grid-cols-3 gap-2 md:grid-cols-6">{photos.map((p) => <Photo key={p} src={p} alt="" className="aspect-square rounded-2xl object-cover" />)}</div></TabsContent>
            <TabsContent value="activity">{acts.map((a) => <p key={a.id}>{new Date(a.created_at).toLocaleString()} — {a.note}</p>)}</TabsContent>
            <TabsContent value="botany">{sp ? <div className="grid gap-1 md:grid-cols-2"><p>Family: {sp.family}</p><p>Native: {sp.native}</p><p>Toxicity: {sp.toxicity}</p><p>Pests: {sp.pests}</p><p>Diseases: {sp.diseases}</p><p>Sources: {sp.sources}</p></div> : 'Not in the library.'}</TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
