// Publications with Crossref metadata: a paper file needs only `doi` and `themes`; title, authors,
// venue, year and volume are fetched at build time, so in-press papers pick up their volume and pages
// on the next build. Anything written in the file wins over Crossref.
import { getCollection, type CollectionEntry } from 'astro:content';

export const KENTECH_SINCE = 2022; // PI joined KENTECH in 2022.04

type Data = CollectionEntry<'publications'>['data'];
export type Pub = { id: string; data: Data & { title: string; authors: string; venue: string; year: number; fullNames?: string[]; date?: Date } };

const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const clean = (s?: string) => s && decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const initials = (given: string) => given.replace(/\./g, ' ').split(/[\s\-‐]+/).filter(Boolean).map((w) => `${w[0]}.`).join(' ');

// One request per DOI per build. If Crossref is unreachable the build fails and the live site keeps
// its previous version (GitHub Pages only replaces it after a successful build).
// Requests go one at a time: Crossref's public API answers 429 to bursts of parallel requests.
const cache = new Map<string, Promise<any>>();
let queue: Promise<unknown> = Promise.resolve();
const crossref = (doi: string) => {
  if (!cache.has(doi)) cache.set(doi, queue = queue.catch(() => {}).then(async () => {
    for (let i = 0; ; i++) {
      try {
        const r = await fetch(`https://api.crossref.org/works/${doi}`, { headers: { 'User-Agent': 'bsg-homepage' } });
        if (r.ok) return (await r.json()).message;
        if (r.status === 404) throw new Error(`DOI ${doi} not found on Crossref — check the doi field`);
        throw new Error(`Crossref ${r.status}`);
      } catch (e) {
        if (i >= 2 || String(e).includes('not found')) throw e;
        await new Promise((z) => setTimeout(z, 5000));
      }
    }
  }));
  return cache.get(doi)!;
};

function fromCrossref(c: any) {
  const part: number[] = (c['published-print'] ?? c['published-online'] ?? c.issued)['date-parts'][0];
  const pages = (c.page ?? c['article-number'])?.replace(/-/g, '–');
  const people = (c.author ?? []).filter((a: any) => a.family); // skip group authors
  return {
    title: clean(c.title?.[0]),
    authors: people.map((a: any) => `${initials(a.given ?? '')} ${a.family}`.trim()).join(', '),
    fullNames: people.map((a: any) => `${a.given ?? ''} ${a.family}`),
    venue: clean(c['container-title']?.[0]),
    year: part[0],
    volume: [c.volume && `${c.volume}${c.issue ? `(${c.issue})` : ''}`, pages].filter(Boolean).join(', ') || undefined,
    date: new Date(Date.UTC(part[0], (part[1] ?? 12) - 1, part[2] ?? 28)),
  };
}

export async function getPubs(): Promise<Pub[]> {
  const pubs = await Promise.all((await getCollection('publications')).map(async ({ id, data }) => {
    const own = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
    const cr = data.doi ? fromCrossref(await crossref(data.doi)) : {};
    const merged: any = { ...cr, ...own };
    if (own.authors) delete merged.fullNames; // hand-written author list: match lab members by initials
    for (const k of ['title', 'authors', 'venue', 'year']) {
      if (!merged[k]) throw new Error(`src/data/publications/${id}.yaml: "${k}" is missing (add a doi, or write it in the file)`);
    }
    return { id, data: merged } as Pub;
  }));
  // Newest first: year, then publication date from Crossref, then title.
  return pubs.sort((a, b) => b.data.year - a.data.year || +(b.data.date ?? 0) - +(a.data.date ?? 0) || a.data.title.localeCompare(b.data.title));
}
