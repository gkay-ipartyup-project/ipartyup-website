import { FREE_ROOM_LIMIT } from "@/lib/room-plans"
import { GOOGLE_PLAY_URL } from "@/lib/constants"
import { DEFAULT_OG_IMAGE, HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo"

const siteId = SITE_URL + "/#website"
const appId = SITE_URL + "/#app"

function StructuredData({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />
}

export function SiteData() {
  return <StructuredData graph={[
    {
      "@type": "WebSite", "@id": siteId,
      name: "iPartyUp", url: SITE_URL + "/",
    },
    {
      "@type": "WebPage", "@id": SITE_URL + "/",
      name: HOME_TITLE, description: HOME_DESCRIPTION,
      isPartOf: { "@id": siteId }, mainEntity: { "@id": appId },
    },
    {
      "@type": "SoftwareApplication", "@id": appId,
      name: "iPartyUp", description: HOME_DESCRIPTION,
      applicationCategory: "EntertainmentApplication",
      operatingSystem: ["Android", "Windows", "macOS"],
      url: SITE_URL + "/", image: SITE_URL + DEFAULT_OG_IMAGE.url,
      downloadUrl: SITE_URL + "/download", installUrl: GOOGLE_PLAY_URL,
      featureList: ["Synchronized playback", "Private watch parties", "Voice chat", "Text chat", "Avatar frames", "Profile effects", "Nameplates"],
      offers: {
        "@type": "Offer", name: `Free rooms for up to ${FREE_ROOM_LIMIT} people`,
        price: "0", priceCurrency: "USD", url: SITE_URL + "/pricing",
      },
    },
  ]} />
}

export function GuideData({ page }: {
  page: { path: string; title: string; description: string; label: string }
}) {
  const url = SITE_URL + page.path
  return <StructuredData graph={[
    {
      "@type": "WebPage", "@id": url, url,
      name: page.title, description: page.description,
      isPartOf: { "@id": siteId }, about: { "@id": appId },
      breadcrumb: { "@id": url + "#breadcrumbs" },
    },
    {
      "@type": "BreadcrumbList", "@id": url + "#breadcrumbs",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "iPartyUp", item: SITE_URL + "/" },
        { "@type": "ListItem", position: 2, name: page.label, item: url },
      ],
    },
  ]} />
}
