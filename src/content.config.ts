// Lab data lives in src/data/ (one YAML file per member / paper / photo, each photo beside its file)
// and src/content/**.md. Files starting with _ are fill-in templates and are not shown. Photos are referenced relatively (./hblee.jpg) and resized at build time.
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
  loader: glob({ pattern: '[^_]*.yaml', base: 'src/data/members' }), // file name = id
  schema: ({ image }) => z.object({
    name: z.string(),
    name_ko: opt,
    role: z.enum(['PI', 'Postdoc', 'PhD', 'MS', 'BS', 'Staff']), // program; Alumni is decided by `end`
    start: optDate, // joined
    end: optDate, // graduation / leaving date, entered when it happens: the person then shows under Alumni
    email: opt,
    photo: image().optional(), // beside this file, e.g. ./jsong.jpg
    interests: opt,
    current: opt, // Alumni only: current affiliation
    education: opt, // one line, e.g. "B.S. in Energy Engineering, KENTECH"
    bio: opt, // short self-introduction paragraph
    // PI only
    title: opt,
    department: opt,
    degrees: z.array(z.object({ degree: z.string(), institution: z.string(), year: z.number() })).default([]),
    experience: z.array(z.object({ position: z.string(), org: z.string(), period: z.string() })).default([]),
    awards: z.array(z.string()).default([]),
    cv: optUrl,
    scholar: optUrl,
    orcid: optUrl,
    linkedin: optUrl,
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: '[^_]*.yaml', base: 'src/data/publications' }),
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
    themes: z.array(reference('research')).min(1), // research topic ids → filter buttons on home
    thumb: opt, // thumbnail under public/, e.g. /papers/thumbs/kim2026.png (4:3)
    code: optUrl, // code repository
    not_lab: z.array(z.string()).default([]), // co-authors wrongly bolded as lab members (rare once Crossref gives full names)
  }),
});

// Markdown: one file per research topic / news post under src/content/.
const research = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: 'src/content/research' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    short: z.string(), // short label for filter chips, e.g. "Microstructures"
    summary: z.string(),
    image: image().optional(), // full infographic shown when the theme unfolds, beside this file
    cover: image().optional(), // small card image (text-free); falls back to image
    order: z.number().default(99),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: 'src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '[^_]*.yaml', base: 'src/data/gallery' }),
  schema: ({ image }) => z.object({ image: image(), caption: z.string(), date: z.coerce.date() }), // image beside the file
});

const site = defineCollection({
  loader: file('src/data/site.yaml'),
  schema: ({ image }) => z.object({
    name: z.string(),
    fullName: z.string(),
    fullNameKo: opt,
    department: opt,
    affiliation: z.string(),
    affiliationFull: z.string(),
    mission: z.string(),
    tagline: z.string(),
    about: z.string(),
    homePhoto: image().optional(),
    homePhotoCaption: opt,
    recruiting: z.string(),
    positions: z.array(z.object({ title: z.string(), description: z.string() })).default([]),
    apply: z.array(z.string()).default([]),
    email: z.string(),
    phone: opt,
    office: opt,
    address: z.string(),
    addressKo: opt,
    mapQuery: z.string(),
    github: optUrl,
    noindex: z.boolean().default(false),
  }),
});

export const collections = { site, members, publications, research, news, gallery };
