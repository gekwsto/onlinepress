import { prisma } from '@/lib/db';
import { ArticleStatus } from '@/generated/prisma/enums';
import { DISPLAY_CATEGORIES } from '@/config/categories';
import Header from './Header';

export default async function HeaderWrapper() {
  // DISPLAY_CATEGORIES already carries {name, slug} for every nav category — no need to
  // round-trip through Prisma for data that's already available statically. The recent-
  // articles ticker below is the only genuinely live part of the header.
  const recentArticles = await prisma.article.findMany({
    where: { status: ArticleStatus.PUBLISHED },
    orderBy: { publishedAt: 'desc' },
    take: 8,
    select: { title: true },
  });

  const newsItems = recentArticles.map((a) => a.title);
  const categories = DISPLAY_CATEGORIES.map(({ name, slug }) => ({ name, slug }));
  return <Header categories={categories} newsItems={newsItems} />;
}
