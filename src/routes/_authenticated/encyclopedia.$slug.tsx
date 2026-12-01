import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { SPECIES } from '@/lib/species';
import { collectionQuery } from '@/lib/plant-data';
import { Button } from '@/components/ui/button';
import { meta, Panel } from '@/components/app/primitives';
import { PlantForm } from '@/components/app/plant-form';
import { speciesImage, speciesPhotoCredit } from '@/lib/species-images';
export const Route = createFileRoute('/_authenticated/encyclopedia/$slug')({
  loader: ({ params }) => { const sp = SPECIES.find((s) => s.slug === params.slug); if (!sp) throw notFound(); return sp; },
  head: ({ loaderData }) => meta(loaderData?.common ?? 'Species', loaderData?.description ?? 'Species care sheet.'),
  component: Page,
});
function Page() {
  const sp = Route.useLoaderData(); const { data } = useQuery(collectionQuery);
  const credit = speciesPhotoCredit(sp.slug);
  const rows: [string, string][] = [['Family', sp.family], ['Genus / species', `${sp.genus} ${sp.species}`], ['Native region', sp.native], ['Watering', sp.watering], ['Light', sp.light], ['Temperature', sp.temperature], ['Humidity', sp.humidity], ['Soil', sp.soil], ['Fertilizing', sp.fertilizing], ['Flowering', sp.flowering], ['Pruning', sp.pruning], ['Repotting', sp.repotting], ['Propagation', sp.propagation], ['Common diseases', sp.diseases], ['Common pests', sp.pests], ['Treatment', sp.treatment], ['Toxicity', sp.toxicity], ['Seasonal care', sp.seasonal], ['Difficulty', sp.difficulty], ['Sources', sp.sources]];
  return <div className="mx-auto max-w-5xl px-4 py-8">
    <Link to="/encyclopedia" className="text-xs text-muted-foreground">← Encyclopedia</Link>
    <div className="my-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-5xl">{sp.common}</h1><p className="mt-2 italic text-muted-foreground">{sp.scientific}</p></div><PlantForm locations={data?.settings?.locations ?? []} preset={{ nickname: sp.common, common_name: sp.common, scientific_name: sp.scientific, sunlight: sp.light, flowering: sp.categories.includes('flowering'), environment: sp.categories.includes('outdoor') ? 'outdoor' : 'indoor' }} trigger={<Button><Plus />Add to My Plants</Button>} /></div>
    {speciesImage(sp.slug) && <img src={speciesImage(sp.slug)} alt={sp.scientific} className="mb-6 h-80 w-full rounded-3xl object-cover md:h-[28rem]" />}
    {credit && <p className="mb-6 text-xs text-muted-foreground">Photo: <a href={credit.source} target="_blank" rel="noreferrer" className="underline">{credit.author}</a> · <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="underline">{credit.license}</a> · Resized for display</p>}
    <p className="mb-6 text-lg text-muted-foreground">{sp.description}</p>
    <Panel><dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-xs uppercase text-botanic">{k}</dt><dd className="mt-1 text-sm capitalize-first">{v}</dd></div>)}</dl></Panel>
  </div>;
}
