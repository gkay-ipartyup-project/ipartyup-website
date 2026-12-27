import { FREE_ROOM_LIMIT } from "./room-plans"
import type { Metadata } from "next"

export const SITE_URL = "https://ipartyup.party"

export const HOME_TITLE = "iPartyUp | Watch Movies, Anime & TV Shows Together Online"
export const HOME_DESCRIPTION =
  `Host a free watch party for up to ${FREE_ROOM_LIMIT} people. Watch movies, anime, TV shows or YouTube in sync with voice chat on Android, Windows and macOS.`

export const WATCH_GUIDE = {
  path: "/how-to-watch-together",
  label: "Watch party guide",
  title: "How to Watch Movies Together Online With Voice Chat | iPartyUp",
  description: "Set up a private watch party on Android, Windows or Mac. Check your devices, invite a friend with a room code and keep playback in sync.",
}

export const COMPARISON = {
  path: "/rave-alternative",
  label: "Why iPartyUp?",
  title: "iPartyUp | Rave Alternative With Custom Profiles & Voice Chat",
  description: `Try iPartyUp for synced movies and anime, voice chat and custom profile effects. Host up to ${FREE_ROOM_LIMIT} people free or choose unlimited room size with Premium.`,
}

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg?v=3",
  width: 1280,
  height: 720,
  type: "image/jpeg",
  alt: "iPartyUp - Watch Together, Even When Apart",
} as const

export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
  },
}

interface PageMetadataOptions {
  title: string
  description: string
  path: string
}

/**
 * Generates consistent page-level SEO metadata with an explicit self-referencing
 * canonical URL plus Open Graph and Twitter large-image preview tags.
 */
export function createPageMetadata({
  title,
  description,
  path,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "")
  const canonicalUrl = new URL(normalizedPath, SITE_URL).href

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      siteName: "iPartyUp",
      locale: "en_US",
      url: canonicalUrl,
      title,
      description,
      images: [{ ...DEFAULT_OG_IMAGE }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  }
}
