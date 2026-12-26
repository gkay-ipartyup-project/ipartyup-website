import { Hero } from "@/components/hero"
import { Faq } from "@/components/faq"
import { Frame, Callout } from "@/components/frame"
import { fetchInitialPublishedUpdates } from "@/lib/public-data"
import { createPageMetadata, HOME_TITLE, HOME_DESCRIPTION } from "@/lib/seo"
import { SiteData } from "@/components/search-data"

export const revalidate = 300

export const metadata = createPageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/"
})

export default async function Page(){
  const updates = await fetchInitialPublishedUpdates()
  const latest = updates?.[0] ?? null
  return <Frame>
    <SiteData />
    <Hero latestVersion={latest?.version ?? null} latestHeadline={latest?.changelog_meta?.headline ?? null}/>
    <Faq/>
    <Callout/>
  </Frame>
}
