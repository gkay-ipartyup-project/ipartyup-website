import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import './globals.css'
import './site.css'
import './pages.css'
import './responsive.css'
import './cinema.css'
import SiteSettingsWrapper from '@/components/SiteSettingsWrapper'
import { AssetGuard } from '@/components/asset-guard'
import { LanguageProvider } from '@/lib/language-context'

import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'iPartyUp - Watch Together in Sync',
  description:
    'iPartyUp is a synchronized watch-party streaming app for Windows, macOS, and Android. Watch movies, series, and anime together in sync with friends and family.',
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
  openGraph: {
    type: 'website',
    siteName: 'iPartyUp',
    locale: 'en_US',
    url: SITE_URL,
    title: 'iPartyUp - Watch Together in Sync',
    description:
      'iPartyUp is a synchronized watch-party streaming app for Windows, macOS, and Android. Watch movies, series, and anime together in sync with friends and family.',
    images: [{ ...DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'iPartyUp - Watch Together in Sync',
    description:
      'iPartyUp is a synchronized watch-party streaming app for Windows, macOS, and Android. Watch movies, series, and anime together in sync with friends and family.',
    images: [DEFAULT_OG_IMAGE.url],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "iPartyUp",
    "url": "https://ipartyup.party",
    "description":
      "iPartyUp is a synchronized watch-party streaming app for Windows, macOS, and Android. Watch movies, series, and anime together in sync with friends and family.",
  }

  const sitelinksSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "iPartyUp Pages & Resources",
    "numberOfItems": 4,
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "item": {
          "@type": "WebPage",
          "@id": "https://ipartyup.party/about",
          "name": "About iPartyUp",
          "description": "Learn about iPartyUp, available on Windows, macOS, and Android, with iOS on the way."
        }
      },
      {
        "@type": "ListItem",
        "position": 2,
        "item": {
          "@type": "WebPage",
          "@id": "https://ipartyup.party/pricing",
          "name": "Pricing",
          "description": "Start watching for free, or support independent development with the Premium Supporter plan."
        }
      },
      {
        "@type": "ListItem",
        "position": 3,
        "item": {
          "@type": "WebPage",
          "@id": "https://ipartyup.party/download",
          "name": "Download",
          "description": "Get the official iPartyUp apps for Windows, macOS, and Android on Google Play."
        }
      },
      {
        "@type": "ListItem",
        "position": 4,
        "item": {
          "@type": "WebPage",
          "@id": "https://ipartyup.party/updates",
          "name": "What's New",
          "description": "View live iPartyUp release notes, new features, bug fixes, and improvements."
        }
      }
    ]
  }

  return (
    <html
      lang="en"
      className="bg-background"
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" as="font" href="/fonts/jakarta-latin.woff2" type="font/woff2" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(sitelinksSchema) }}
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <LanguageProvider>
          <AssetGuard />
          <SiteSettingsWrapper>
            {children}
            {process.env.NODE_ENV === 'production' && <Analytics />}
          </SiteSettingsWrapper>
        </LanguageProvider>
      </body>
    </html>
  )
}
