import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header, Footer, TopBar } from '@/components/layout';
import StickyBar from '@/components/StickyBar';
import ChatWidget from '@/components/ChatWidget';
import Analytics from '@/components/Analytics';
import { JsonLd, organizationSchema, websiteSchema } from '@/components/seo';
import { SITE_NAME, SITE_URL, PHONE, ADDRESS, HIC_NUMBER, OG_IMAGE, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from '@/lib/constants';

import Script from "next/script";
import { TOWN_COUNT } from '@/lib/site-facts';
import { AVERAGE_RATING, GOOGLE_REVIEW_COUNT } from '@/lib/reviews';
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `Siding Contractor MA | Windows, Doors & Exterior | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `Siding contractor in Massachusetts: vinyl, fiber cement, cedar, clapboard, trim, windows and doors. ${AVERAGE_RATING} from ${GOOGLE_REVIEW_COUNT} Google reviews. Licensed HIC #${HIC_NUMBER} & insured. FREE estimates. Call ${PHONE}`,
  icons: {
    icon: '/images/logo-200.png',
    shortcut: '/images/logo-200.png',
    apple: '/images/logo-200.png',
  },
  keywords: [
    'siding installation Massachusetts',
    'vinyl siding installation Worcester',
    'fiber cement siding Massachusetts',
    'window replacement Massachusetts',
    'energy efficient windows MA',
    'door installation contractor MA',
    'home improvement Massachusetts',
    'exterior contractor Charlton MA',
    'exterior renovation New England',
    'James Hardie siding installer MA',
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Siding Contractor in Massachusetts`,
    description: `Siding, trim, windows and doors across ${TOWN_COUNT} Massachusetts towns. ${AVERAGE_RATING} on Google (${GOOGLE_REVIEW_COUNT} reviews), licensed HIC #${HIC_NUMBER}.`,
    images: [
      {
        url: OG_IMAGE,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: `Completed siding replacement by ${SITE_NAME}, a licensed Massachusetts exterior contractor`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | Siding, Windows & Doors in Massachusetts`,
    description: `Licensed Massachusetts exterior contractor (HIC #${HIC_NUMBER}). Siding, windows and doors, installed by our own crew. Free written estimates.`,
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    // Geo meta tags for local SEO
    'geo.region': 'US-MA',
    'geo.placename': ADDRESS.city,
    'geo.position': `${ADDRESS.lat};${ADDRESS.lng}`,
    'ICBM': `${ADDRESS.lat}, ${ADDRESS.lng}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* No dns-prefetch for googletagmanager or connect.facebook.net: neither
            script is on the page (the env vars are unset), so the hints resolved
            hosts nothing ever contacted. Lighthouse counts them against the
            connection budget. Restore them if analytics is switched on. */}
        {/* AI Search Engine Discovery - llms.txt for AI crawlers */}
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM Information" />
        <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLM Full Information" />
        {/* Speakable meta for voice assistants and AI */}
        <meta name="ai-content-declaration" content="This website contains factual business information about Maia Construction, a licensed Massachusetts home improvement contractor." />
      </head>
      <body className={`${inter.variable} font-sans antialiased pb-20 lg:pb-0`}>
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-amber-400 focus:text-slate-900 focus:rounded-lg focus:font-semibold"
        >
          Skip to main content
        </a>
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
        <Analytics />
        <TopBar />
        <Header />
        <main id="main-content" role="main" aria-label="Main content">
          {children}
        </main>
        <Footer />
        <StickyBar />
        <ChatWidget />
              {/* GHL External Tracking (Settings > External Tracking) */}
        <Script
          id="ghl-external-tracking"
          src="https://link.msgsndr.com/js/external-tracking.js"
          data-tracking-id="tk_441e209ef75d424f9b4061dd31387464"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
