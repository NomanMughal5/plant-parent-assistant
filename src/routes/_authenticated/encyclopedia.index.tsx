import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { CATEGORIES, SPECIES } from '@/lib/species';
import { Input } from '@/components/ui/input';
import { Heading, meta } from '@/components/app/primitives';
import {Leaf} from 'lucide-react';
import { speciesImage } from '@/lib/species-images';
export const Route = createFileRoute('/_authenticated/encyclopedia/')({ head: () => meta('Encyclopedia', 'A searchable botanical library of care sheets.'), component: Enc });
const s = 'h-10 rounded-full border border-input bg-secondary px-4 text-xs';
function Enc() {
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [diff, setDiff] = useState(''); const [pet, setPet] = useState(false); const [light, setLight] = useState('');
  const list = SPECIES.filter((x) => (!cat || x.categories.includes(cat)) && (!diff || x.difficulty === diff) && (!pet || x.petSafe) && (!light || x.light.toLowerCase().includes(light)) && `${x.common} ${x.scientific} ${x.family}`.toLowerCase().includes(q.toLowerCase()));
  return <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-8">
    <Heading eyebrow={`${SPECIES.length} species`} title="Encyclopedia" />
    <div className="mb-4 flex flex-wrap gap-2"><button onClick={() => setCat('')} className={`rounded-full px-4 py-2 text-xs ${!cat ? 'bg-lime text-lime-foreground' : 'glass'}`}>All</button>{CATEGORIES.map(([k, l]) => <button key={k} onClick={() => setCat(k)} className={`rounded-full px-4 py-2 text-xs ${cat === k ? 'bg-lime text-lime-foreground' : 'glass'}`}>{l}</button>)}</div>
    <div className="mb-6 flex flex-wrap gap-2"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search species" className="h-10 w-64 rounded-full" /><select className={s} value={diff} onChange={(e) => setDiff(e.target.value)}><option value="">Any difficulty</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option></select><select className={s} value={light} onChange={(e) => setLight(e.target.value)}><option value="">Any light</option><option value="low">Low</option><option value="indirect">Indirect</option><option value="full sun">Full sun</option></select><button onClick={() => setPet(!pet)} className={`rounded-full px-4 text-xs ${pet ? 'bg-lime text-lime-foreground' : 'glass'}`}>Pet safe</button></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((x) => <Link key={x.slug} to="/encyclopedia/$slug" params={{ slug: x.slug }} className="group relative h-80 overflow-hidden rounded-3xl bg-mist">{speciesImage(x.slug) ? <img src={speciesImage(x.slug)} alt={x.scientific} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105"/> : <div className="flex h-52 items-center justify-center"><Leaf className="size-20 text-paper-foreground/30"/></div>}<div className="glass absolute inset-x-3 bottom-3 rounded-2xl p-4"><h3 className="text-lg">{x.common}</h3><p className="text-xs italic text-muted-foreground">{x.scientific}</p><p className="mt-2 text-[11px] capitalize text-lime">{x.difficulty} · {x.petSafe ? 'Pet safe' : 'Toxic to pets'}</p></div></Link>)}</div>
  </div>;
}
