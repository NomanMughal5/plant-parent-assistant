import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState } from 'react';
import { Camera, Upload, X, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { analyzePlant } from '@/lib/scanner.functions';
import { collectionQuery, createPlant, dayAfter, uploadPhoto } from '@/lib/plant-data';
import { fileToDataUrl, imageQuality } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Heading, meta, Panel } from '@/components/app/primitives';

export const Route = createFileRoute('/_authenticated/scanner')({ head: () => meta('Plant Scanner', 'Identify plants and analyse visible health from photos.'), component: Scanner });
type Result = Awaited<ReturnType<typeof analyzePlant>>;

function Scanner() {
  const run = useServerFn(analyzePlant);
  const qc = useQueryClient();
  const { data } = useQuery(collectionQuery);
  const [mode, setMode] = useState<'identify' | 'health'>('identify');
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [target, setTarget] = useState('');
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  useEffect(()=>()=>{stream.current?.getTracks().forEach(t=>t.stop());},[]);
  const [live, setLive] = useState(false);
  async function add(files: FileList | null) {
    for (const f of Array.from(files ?? []).slice(0, 4 - images.length)) {
      const d = await fileToDataUrl(f, 1200);
      const q = await imageQuality(d);
      if (!q.ok) toast.warning(q.reason);
      setImages((s) => [...s, d].slice(0, 4));
    }
  }
  async function camera() {
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); stream.current=s; if (video.current) { video.current.srcObject = s; await video.current.play(); setLive(true); } } catch { toast.error('Camera unavailable — upload a photo instead.'); }
  }
  function capture() {
    const v = video.current; if (!v) return;
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d')?.drawImage(v, 0, 0);
    setImages((s) => [...s, c.toDataURL('image/jpeg', 0.85)].slice(0, 4));
    (v.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop()); setLive(false);
  }
  async function scan() {
    setBusy(true); setResult(null);
    try { setResult(await run({ data: { mode, images } })); } catch (e) { toast.error((e as Error).message || 'Analysis failed'); } finally { setBusy(false); }
  }
  async function save(asNew: boolean) {
    if (!result) return;
    try {
      const path = images[0] ? await uploadPhoto(images[0]) : null;
      let plantId = target || null;
      if (asNew) { const p = await createPlant({ nickname: result.common_name, common_name: result.common_name, scientific_name: result.scientific_name, photo_url: path, health: result.health }); plantId = p.id; }
      else if (plantId) {const r=await supabase.from('plants').update({ health: result.health }).eq('id', plantId);if(r.error)throw r.error;}
      const scan=await supabase.from('scans').insert({ plant_id: plantId, mode, image_url: path, result });
      if(scan.error)throw scan.error;
      if (plantId) {const activity=await supabase.from('activities').insert({ plant_id: plantId, type: 'scan', note: `Health scan: ${result.summary.slice(0, 80)}` });if(activity.error)throw activity.error;setTarget(plantId);}
      qc.invalidateQueries({ queryKey: ['collection'] }); toast.success('Scan saved');
    } catch (e) { toast.error((e as Error).message); }
  }
  async function makeTasks() {
    if (!result) return;
    const {error}=await supabase.from('tasks').insert(result.actions.slice(0, 5).map((a, i) => ({ plant_id: target || null, title: a, type: 'custom', due_date: dayAfter(i), priority: 'high' })));
    if(error){toast.error(error.message);return;}
    qc.invalidateQueries({ queryKey: ['collection'] }); toast.success('Care tasks created');
  }
  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8 md:px-8">
      <Heading eyebrow="Botanical vision" title="Plant Scanner"><div className="glass flex rounded-full p-1">{(['identify', 'health'] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`rounded-full px-4 py-2 text-xs ${mode === m ? 'bg-lime text-lime-foreground' : 'text-muted-foreground'}`}>{m === 'identify' ? 'Identification' : 'Health analysis'}</button>)}</div></Heading>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Panel>
          <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }} className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-dashed border-lime/40 bg-ink">
            <video ref={video} playsInline muted className={`absolute inset-0 size-full object-cover ${live ? '' : 'hidden'}`} />
            {!live && images[0] && <img src={images[0]} alt="Selected plant" className="absolute inset-0 size-full object-cover" />}
            {!live && !images[0] && <div className="text-center text-sm text-muted-foreground"><ScanLine className="mx-auto mb-3 size-10 text-lime" />Drop photos here, upload, or use your camera</div>}
            <div className="pointer-events-none absolute inset-8 rounded-3xl border border-lime/50" />
            {(busy || live) && <div className="absolute inset-x-8 h-0.5 animate-scan-line bg-lime shadow-lime" />}
            {busy && <div className="absolute size-40 animate-ring-pulse rounded-full border-2 border-lime" />}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {images.map((im, i) => <div key={i} className="relative"><img src={im} alt="" className="size-16 rounded-2xl object-cover" /><button aria-label="Remove" onClick={() => setImages((s) => s.filter((_, k) => k !== i))} className="absolute -right-1 -top-1 rounded-full bg-ink p-1"><X className="size-3" /></button></div>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full glass px-4 py-2 text-sm"><Upload className="size-4" />Upload<input type="file" accept="image/*" multiple className="hidden" onChange={(e) => add(e.target.files)} /></label>
            {live ? <Button onClick={capture}><Camera />Capture</Button> : <Button variant="glass" onClick={camera}><Camera />Camera</Button>}
            {images.length > 0 && <Button variant="glass" onClick={() => { setImages([]); setResult(null); }}>Retake</Button>}
            <Button className="ml-auto" disabled={!images.length || busy} onClick={scan}>{busy ? 'Analysing…' : 'Scan'}</Button>
          </div>
        </Panel>
        <Panel title="Results">
          {busy ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-2xl bg-secondary" />)}</div> : !result ? <p className="text-sm text-muted-foreground">Add up to four clear photos, then scan. Results are AI estimates, not guaranteed diagnoses.</p> : (
            <div className="space-y-4 text-sm">
              <div><h2 className="text-3xl">{result.common_name}</h2><p className="italic text-muted-foreground">{result.scientific_name} · {result.family}</p>{result.confidence != null && <p className="mt-2 text-xs text-lime">AI confidence {Math.round(result.confidence * 100)}%</p>}</div>
              <p>{result.summary}</p>
              <R t="Confirmed observations" items={result.observations} />
              <R t="Possible causes" items={result.possible_causes} />
              <R t="Uncertain findings" items={result.uncertain_findings} />
              <R t="Recommended actions" items={result.actions} />
              <select className="h-10 w-full rounded-full border border-input bg-secondary px-4 text-xs" value={target} onChange={(e) => setTarget(e.target.value)}><option value="">Choose a plant to attach…</option>{data?.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}</select>
              <div className="flex flex-wrap gap-2"><Button disabled={!target} onClick={() => save(false)}>Save to plant</Button><Button variant="glass" onClick={() => save(true)}>Create new plant</Button><Button variant="glass" onClick={makeTasks}>Make care tasks</Button></div>
              {target && <Link to="/plants/$id" params={{ id: target }} className="text-xs text-lime">Open plant profile</Link>}
            </div>)}
        </Panel>
      </div>
    </div>
  );
}
function R({ t, items }: { t: string; items: string[] }) { return items.length ? <div><p className="mb-1 text-xs uppercase text-botanic">{t}</p>{items.map((x) => <p key={x} className="text-muted-foreground">• {x}</p>)}</div> : null; }
