import type { Metadata } from "next"
import { DownloadClient } from "@/components/download-client"
import { fetchInitialLatestDownloads } from "@/lib/public-data"
import { createPageMetadata } from "@/lib/seo"

export const revalidate = 300

export const metadata: Metadata = createPageMetadata({
  title: "Download iPartyUp App - Windows, macOS & Android Installers",
  description:
    "Get iPartyUp for Windows or macOS, or download the Android app from Google Play. iOS is coming soon.",
  path: "/download",
})

export default async function DownloadPage() {
  const initialData = await fetchInitialLatestDownloads()
  return <DownloadClient initialData={initialData} />
}
