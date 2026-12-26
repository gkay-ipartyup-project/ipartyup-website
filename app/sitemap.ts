import type { MetadataRoute } from "next"
import { fetchInitialPublishedUpdates } from "@/lib/public-data"
import { SITE_URL, WATCH_GUIDE, COMPARISON } from "@/lib/seo"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const updates = await fetchInitialPublishedUpdates()
  const latestUpdateIso =
    updates?.[0]?.published_at ?? updates?.[0]?.created_at ?? null
  const latestReleaseDate = latestUpdateIso
    ? new Date(latestUpdateIso)
    : new Date("2026-11-25T00:00:00Z")

  const safeReleaseDate = Number.isNaN(latestReleaseDate.getTime())
    ? new Date("2026-11-25T00:00:00Z")
    : latestReleaseDate

  const staticLastModified = new Date("2026-12-21T00:00:00Z")

  const guideDate = new Date("2026-12-26T00:00:00Z")
  const landingDate = new Date(Math.max(guideDate.getTime(), safeReleaseDate.getTime()))

  return [
    ...[WATCH_GUIDE, COMPARISON].map(({path}) => ({
      url: SITE_URL + path,
      lastModified: guideDate,
    })),
    ...["refund","return","delivery","cancellation","support"].map(path=>({url:SITE_URL+"/"+path,lastModified:staticLastModified,changeFrequency:"monthly" as const,priority:0.5})),
    {
      url: `${SITE_URL}/`,
      lastModified: landingDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/download`,
      lastModified: landingDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/updates`,
      lastModified: safeReleaseDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: guideDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: staticLastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: staticLastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: staticLastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ]
}
