// Lab data lives in src/data/ (one YAML file per member / paper / photo) and src/content/**.md.
// Edited directly on GitHub; see README.md.
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Empty string in YAML means "not provided yet" and is treated as absent.
const opt = z.string().optional().transform((s) => s || undefined);
// Dates are bare YYYY-MM-DD; an empty value means none.
const optDate = z.preprocess((v) => v || undefined, z.coerce.date().optional());
const optUrl = z.string().url().or(z.literal('')).optional().transform((s) => s || undefined);

const members = defineCollection({
  loader: glob({ pattern: '*.yaml', base: 'src/data/members' }), // file name = id
  schema: z.object({
    name: z.string(),
    name_ko: opt,
    role: z.enum(['PI', 'Postdoc', 'PhD', 'MS', 'BS', 'Staff']), // program; Alumni is decided by `end`
    start: optDate, // joined
    end: optDate, // graduation / leaving date, entered when it happens: the person then shows under Alumni
    email: opt,
    photo: opt, // path under public/, e.g. /members/jsong.jpg
    interests: opt,
    current: opt, // Alumni only: current affiliation
    education: opt, // one line, e.g. "B.S. in Energy Engineering, KENTECH"
    bio: opt, // short self-introduction paragraph (People page)
    homepage: optUrl,
  }),
});

const professor = defineCollection({
  loader: file('src/data/professor.yaml'),
  schema: z.object({
    title: z.string(),
    department: z.string(),
    bio: z.string(),
    education: z.array(z.object({ degree: z.string(), institution: z.string(), year: z.number() })),
    experience: z.array(z.object({ position: z.string(), org: z.string(), period: z.string() })),
    awards: z.array(z.string()).default([]),
    cv: optUrl,
    scholar: optUrl,
    orcid: optUrl,
    linkedin: optUrl,
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: '*.yaml', base: 'src/data/publications' }),
  // With a DOI, title/authors/venue/year/volume come from Crossref at build time (src/pubs.ts);
  // a value written here overrides Crossref. Without a DOI they must be written here.
  schema: z.object({
    type: z.enum(['journal', 'conference', 'patent', 'book']).default('journal'),
    title: opt,
    authors: opt, // "J. S. Kim, J. Song"; "*" corresponding, "†" equal contribution
    venue: opt,
    year: z.number().optional(),
    volume: opt, // "12(3), 1234–1240"
    doi: opt, // "10.1016/..." only; link is built automatically
    link: optUrl, // use when there is no DOI (patent, preprint)
    pdf: opt, // path under public/, e.g. /papers/kim2026.pdf, or a full URL
    themes: z.array(reference('research')).min(1), // research topic ids → filter buttons on /publications
    thumb: opt, // thumbnail under public/, e.g. /papers/thumbs/kim2026.png (4:3)
    code: optUrl, // code repository
    highlight: z.boolean().default(false),
    not_lab: z.array(z.string()).default([]), // co-authors wrongly bolded as lab members (rare once Crossref gives full names)
  }),
});

// Markdown: one file per research topic / news post under src/content/.
const research = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/research' }),
  schema: z.object({
    title: z.string(),
    short: z.string(), // short label for filter chips, e.g. "Microstructures"
    summary: z.string(),
    image: opt, // detail page: full infographic (1200×800)
    cover: opt, // cards on home/list: simple text-free image (600×400); falls back to image
    order: z.number().default(99),
    related: z.array(z.string()).default([]), // publication ids
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.enum(['paper', 'award', 'event']).default('event'),
    image: opt,
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '*.yaml', base: 'src/data/gallery' }),
  schema: z.object({ image: z.string(), caption: z.string(), date: z.coerce.date() }),
});

export const collections = { members, professor, publications, research, news, gallery };
