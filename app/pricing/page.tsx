import type { Metadata } from "next"
import { PricingClient } from "@/components/pricing-client"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "iPartyUp Pricing | Free Watch Parties & Premium Supporter",
  description:
    "Compare free rooms for up to 3 viewers with Premium rooms for up to 12. See which videos, chat features and host controls each iPartyUp plan includes.",
  path: "/pricing",
})

export default function PricingPage() {
  return <PricingClient />
}
