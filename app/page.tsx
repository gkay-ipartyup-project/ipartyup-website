import { Hero } from "@/components/hero"
import { Faq } from "@/components/faq"
import { Frame, Callout } from "@/components/frame"
import { fetchInitialPublishedUpdates } from "@/lib/public-data"
import { createPageMetadata } from "@/lib/seo"

export const revalidate = 300

export const metadata = createPageMetadata({
  title: "iPartyUp | Watch together, even when apart",
  description: "Host a free watch party on Windows, macOS or Android. Sync movies, shows and anime, see who's ready and talk with friends while you watch.",
  path: "/"
})

export default async function Page(){
  const updates = await fetchInitialPublishedUpdates()
  const latest = updates?.[0] ?? null
  return <Frame><Hero latestVersion={latest?.version ?? null} latestHeadline={latest?.changelog_meta?.headline ?? null}/><Faq/><Callout/></Frame>
}
