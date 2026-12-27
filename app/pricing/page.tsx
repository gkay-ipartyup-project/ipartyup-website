import { FREE_ROOM_LIMIT } from "@/lib/room-plans"
import type { Metadata } from "next"
import { PricingClient } from "@/components/pricing-client"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "iPartyUp Pricing | Free Watch Parties & Premium Supporter",
  description:
    `Host up to ${FREE_ROOM_LIMIT} people for free or choose unlimited room size with Premium. Compare iPartyUp plans, video access and profile extras.`,
  path: "/pricing",
})

export default function PricingPage() {
  return <PricingClient />
}
