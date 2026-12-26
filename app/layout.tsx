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

import { DEFAULT_OG_IMAGE, SITE_URL, HOME_TITLE, HOME_DESCRIPTION } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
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
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ ...DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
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
  return (
    <html
      lang="en"
      className="bg-background"
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" as="font" href="/fonts/jakarta-latin.woff2" type="font/woff2" crossOrigin="anonymous" />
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
