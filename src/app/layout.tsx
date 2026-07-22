import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import HeaderWrapper from '@/components/layout/HeaderWrapper';
import Footer from '@/components/layout/Footer';
import ChromeGate from '@/components/layout/ChromeGate';
import ThemeProvider from '@/components/ThemeProvider';
import ServiceWorkerRegistration from '@/components/push/ServiceWorkerRegistration';
import PushNotificationControl from '@/components/push/PushNotificationControl';
import { BRAND } from '@/config/brand';
import { SITE } from '@/config/site';
import { organizationJsonLd } from '@/lib/seo';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

// Every public page shares this layout, and HeaderWrapper renders a genuinely live
// "recent articles" ticker (prisma.article.findMany, ordered by publishedAt) — there is
// no static fallback for that. Without Partial Prerendering enabled, a page is either
// fully static or fully dynamic; there's no way to statically prerender a page's own
// content while leaving just this one shared header fragment dynamic. Marking the ROOT
// layout dynamic (rather than sprinkling `export const dynamic` across every leaf page)
// keeps this a single source of truth and automatically covers any future page added
// under it, so nobody has to remember to re-declare it. This is also why none of the
// per-page `revalidate` exports below can do anything anymore — force-dynamic means every
// request is rendered fresh, which is a fair trade for a news site where staleness is a
// worse failure mode than an extra Postgres round-trip per request.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.domain),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: ['AI', 'τεχνολογία', 'οικονομία', 'ειδήσεις', 'Ελλάδα', 'επιχειρηματικότητα'],
  authors: [{ name: BRAND.author, url: BRAND.domain }],
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    url: BRAND.domain,
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
  },
  twitter: {
    card: 'summary_large_image',
    site: BRAND.twitterHandle,
    creator: BRAND.twitterHandle,
    title: BRAND.name,
    description: BRAND.tagline,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={SITE.language} className={`${geistSans.variable} ${geistMono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="antialiased bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
        {/* Global NewsMediaOrganization schema — rendered once for every page */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        <ThemeProvider>
          <ServiceWorkerRegistration />
          <ChromeGate><HeaderWrapper /></ChromeGate>
          <main className="min-h-screen">{children}</main>
          <ChromeGate><Footer /></ChromeGate>
          <PushNotificationControl />
        </ThemeProvider>
      </body>
    </html>
  );
}
