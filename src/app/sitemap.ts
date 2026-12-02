import type { MetadataRoute } from 'next';
import records from '@/../content/legacy-details.json';
import { getPageSlugs } from '@/lib/config';
import { SITE_URL } from '@/lib/site-url.mjs';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    ...getPageSlugs().map((slug) => `/${slug}/`),
    ...records.map(({ permalink }) => `${permalink}/`),
  ];

  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
