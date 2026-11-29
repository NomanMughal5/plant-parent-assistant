import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Archive, Grid2X2, List, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { collectionQuery } from '@/lib/plant-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Empty, Heading, meta, Panel, PlantCard, Photo } from '@/components/app/primitives';
import { PlantForm } from '@/components/app/plant-form';
import { Link } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/plants/')({
  validateSearch: (s: Record<string, unknown>): { q?: string } => (typeof s['q'] === 'string' ? {q:s['q']} : {}),
  head: () => meta('My Plants', 'Your personal plant collection.'),
  component: Plants,
});
const sel = 'h-10 rounded-full border border-input bg-secondary px-4 text-xs';

function Plants() {
  const { q: initial } = Route.useSearch();
  const { data } = useQuery(collectionQuery);
  const qc = useQueryClient();
  const [q, setQ] = useState(initial ?? '');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [loc, setLoc] = useState('');
  const [health, setHealth] = useState('');
  const [env, setEnv] = useState('');
  const [archived, setArchived] = useState(false);
  const [sort, setSort] = useState('new');
  const locations = data?.settings?.locations ?? ['Living room', 'Bedroom', 'Balcony', 'Garden'];
  const list = (data?.plants ?? []).filter((p) => p.archived === archived && (!loc || p.location === loc) && (!health || p.health === health) && (!env || p.environment === env) && `${p.nickname} ${p.common_name} ${p.scientific_name}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === 'name' ? a.nickname.localeCompare(b.nickname) : sort === 'old' ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at));
  async function act(id: string, kind: 'archive' | 'delete', value = true) {
    const r = kind === 'delete' ? await supabase.from('plants').delete().eq('id', id) : await supabase.from('plants').update({ archived: value }).eq('id', id);
    if (r.error) { toast.error(r.error.message); return; }
    qc.invalidateQueries({ queryKey: ['collection'] }); toast.success(kind === 'delete' ? 'Plant deleted' : value ? 'Archived' : 'Restored');
  }
  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-8">
      <Heading eyebrow={`${list.length} plants`} title="My Plants"><PlantForm locations={locations} trigger={<Button><Plus />Add plant</Button>} /></Heading>
      <div className="mb-6 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or species" className="h-10 w-64 rounded-full" />
        <select className={sel} value={loc} onChange={(e) => setLoc(e.target.value)}><option value="">All locations</option>{locations.map((l) => <option key={l}>{l}</option>)}</select>
        <select className={sel} value={health} onChange={(e) => setHealth(e.target.value)}><option value="">Any health</option>{['healthy', 'monitoring', 'attention', 'unassessed'].map((h) => <option key={h}>{h}</option>)}</select>
        <select className={sel} value={env} onChange={(e) => setEnv(e.target.value)}><option value="">Indoor & outdoor</option><option value="indoor">Indoor</option><option value="outdoor">Outdoor</option></select>
        <select className={sel} value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">Newest</option><option value="old">Oldest</option><option value="name">Name</option></select>
        <Button variant={archived ? 'default' : 'glass'} onClick={() => setArchived(!archived)}><Archive />Archived</Button>
        <div className="ml-auto flex gap-1"><Button size="icon" variant={view === 'grid' ? 'default' : 'glass'} onClick={() => setView('grid')} aria-label="Grid view"><Grid2X2 /></Button><Button size="icon" variant={view === 'list' ? 'default' : 'glass'} onClick={() => setView('list')} aria-label="List view"><List /></Button></div>
      </div>
      {list.length === 0 ? <Panel><Empty title="No plants match">Adjust your filters or add a plant.</Empty></Panel> : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <div key={p.id} className="group relative"><PlantCard plant={p} /><div className="absolute bottom-4 right-4 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100"><Button size="icon" variant="glass" aria-label="Archive" onClick={() => act(p.id, 'archive', !p.archived)}><Archive /></Button><Button size="icon" variant="glass" aria-label="Delete" onClick={() => confirm(`Delete ${p.nickname}?`) && act(p.id, 'delete')}><Trash2 /></Button></div></div>)}</div>
      ) : (
        <Panel>{list.map((p) => <div key={p.id} className="flex items-center gap-4 border-b border-border py-3 last:border-0"><Photo src={p.photo_url} alt={p.nickname} className="size-14 rounded-2xl object-cover" /><Link to="/plants/$id" params={{ id: p.id }} className="flex-1"><p>{p.nickname}</p><p className="text-xs italic text-muted-foreground">{p.scientific_name}</p></Link><span className="hidden text-xs text-muted-foreground md:block">{p.location}</span><span className="rounded-full bg-secondary px-3 py-1 text-xs capitalize">{p.health}</span><Button size="icon" variant="ghost" aria-label="Archive" onClick={() => act(p.id, 'archive', !p.archived)}><Archive /></Button><Button size="icon" variant="ghost" aria-label="Delete" onClick={() => confirm(`Delete ${p.nickname}?`) && act(p.id, 'delete')}><Trash2 /></Button></div>)}</Panel>
      )}
    </div>
  );
}
