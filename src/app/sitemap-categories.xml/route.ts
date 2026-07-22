import { SITE_URL } from '@/lib/seo';
import { prisma } from '@/lib/db';
import { xmlEscape, xmlResponse } from '@/lib/xml';
import { DISPLAY_CATEGORIES } from '@/config/categories';

// force-dynamic instead of revalidate: without it, a route handler with no dynamic APIs
// is eligible for build-time static generation, and this one's prisma.category.findMany()
// would run during `next build` — unreachable from the Docker builder stage (no
// DATABASE_URL, no network path to the db service). Matches news-sitemap.xml's existing
// pattern; sitemap crawls are infrequent enough that per-request generation is cheap.
export const dynamic = 'force-dynamic';

export async function GET() {
  const displaySlugs = DISPLAY_CATEGORIES.map((c) => c.slug);
  const categories = await prisma.category.findMany({
    where: { slug: { in: displaySlugs } },
    select: { slug: true },
    orderBy: { name: 'asc' },
  });

  const entries = categories.map(
    (c) => `  <url>\n    <loc>${xmlEscape(`${SITE_URL}/category/${c.slug}`)}</loc>\n  </url>`,
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;

  return xmlResponse(xml);
}
