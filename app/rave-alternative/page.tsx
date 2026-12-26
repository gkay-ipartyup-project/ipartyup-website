import { Callout, Frame } from "@/components/frame"
import { GuideData } from "@/components/search-data"
import { Comparison } from "@/components/comparison"
import { COMPARISON, createPageMetadata } from "@/lib/seo"

export const metadata = createPageMetadata(COMPARISON)

export default function Page() {
  return <Frame>
    <GuideData page={COMPARISON} />
    <Comparison />
    <Callout />
  </Frame>
}
