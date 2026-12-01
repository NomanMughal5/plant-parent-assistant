// Maps encyclopedia species slugs to hosted reference photos.
const pointers = import.meta.glob<{ url: string }>('../assets/species/*.jpg.asset.json', { eager: true, import: 'default' });
import monstera from '@/assets/monstera.jpg.asset.json';
const map: Record<string, string> = { monstera: monstera.url };
for (const [path, p] of Object.entries(pointers)) {
  const slug = path.split('/').pop()?.replace('.jpg.asset.json', '');
  if (slug) map[slug] = p.url;
}
export const speciesImage = (slug: string): string | undefined => map[slug];
