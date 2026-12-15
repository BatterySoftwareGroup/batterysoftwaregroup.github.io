// Lab-wide settings from src/data/site.yaml.
import { getEntry } from 'astro:content';

export const SITE = (await getEntry('site', 'lab'))!.data;
