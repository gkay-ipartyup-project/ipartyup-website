import { Callout, Frame } from "@/components/frame"
import { GuideData } from "@/components/search-data"
import { WatchGuide } from "@/components/watch-guide"
import { WATCH_GUIDE, createPageMetadata } from "@/lib/seo"

export const metadata = createPageMetadata(WATCH_GUIDE)

export default function Page() {
  return <Frame>
    <GuideData page={WATCH_GUIDE} />
    <WatchGuide />
    <Callout />
  </Frame>
}
