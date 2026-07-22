import { SITE_URL } from '@/lib/seo';
import { prisma } from '@/lib/db';
import { ArticleStatus, ArticleType } from '@/generated/prisma/enums';
import { xmlEscape, xmlResponse } from '@/lib/xml';

// force-dynamic instead of revalidate: without it, a route handler with no dynamic APIs
// is eligible for build-time static generation, and this one's prisma.article.findMany()
// would run during `next build` — unreachable from the Docker builder stage (no
// DATABASE_URL, no network path to the db service). Matches news-sitemap.xml's existing
// pattern; sitemap crawls are infrequent enough that per-request generation is cheap.
export const dynamic = 'force-dynamic';

export async function GET() {
  const articles = await prisma.article.findMany({
    where: {
      status: ArticleStatus.PUBLISHED,
      articleType: { not: ArticleType.EVERGREEN },
    },
    select: { slug: true, updatedAt: true, publishedAt: true, category: { select: { slug: true } } },
    orderBy: { publishedAt: 'desc' },
  });

  const entries = articles.map((a) => {
    const lastMod = a.updatedAt ?? a.publishedAt ?? new Date();
    return `  <url>
    <loc>${xmlEscape(`${SITE_URL}/${a.category.slug}/${a.slug}`)}</loc>
    <lastmod>${lastMod.toISOString()}</lastmod>
  </url>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;

  return xmlResponse(xml);
}
