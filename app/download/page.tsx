import type { Metadata } from "next"
import { DownloadClient } from "@/components/download-client"
import { fetchInitialLatestDownloads } from "@/lib/public-data"
import { createPageMetadata } from "@/lib/seo"

export const revalidate = 300

export const metadata: Metadata = createPageMetadata({
  title: "Download iPartyUp for Android, Windows & Mac | Watch Party App",
  description:
    "Get the free iPartyUp app for Android, Windows or macOS. Host a movie night or join a friend's watch party with a six-character room code.",
  path: "/download",
})

export default async function DownloadPage() {
  const initialData = await fetchInitialLatestDownloads()
  return <DownloadClient initialData={initialData} />
}
