import { NextResponse, type NextRequest } from "next/server"

const ALLOWED_HOST_SUFFIXES = [".ipartyup.party", ".vercel.app"]
const ALLOWED_EXACT_HOSTS = new Set(["ipartyup.party", "localhost", "127.0.0.1"])

function isAllowedOriginHost(rawUrl: string | null, requestHost: string | null): boolean {
  if (!rawUrl) return true
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    const reqHost = (requestHost || "").split(":")[0].toLowerCase()
    if (reqHost && host === reqHost) return true
    if (ALLOWED_EXACT_HOSTS.has(host)) return true
    return ALLOWED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
  } catch {
    return false
  }
}

export function proxy(request: NextRequest) {
  const secFetchDest = (request.headers.get("sec-fetch-dest") || "").toLowerCase()
  const secFetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase()
  const referer = request.headers.get("referer")
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")

  // Block opening raw iPartyUp image/frame/video/3D assets directly in a browser tab
  if (secFetchDest === "document" || secFetchDest === "iframe" || secFetchDest === "embed" || secFetchDest === "object") {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noimageindex",
      },
    })
  }

  // Block cross-site hotlinking from external domains
  if (secFetchSite === "cross-site") {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noimageindex",
      },
    })
  }

  if (!isAllowedOriginHost(referer, host) || !isAllowedOriginHost(origin, host)) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noimageindex",
      },
    })
  }

  const response = NextResponse.next()
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin")
  response.headers.set("X-Robots-Tag", "noimageindex, nofollow")
  response.headers.set("X-Content-Type-Options", "nosniff")
  return response
}

export const config = {
  matcher: [
    "/studio/:path*",
    "/screen/:path*",
    "/cinema/:path*",
    "/models/:path*",
    "/app-video.mp4",
    "/laptop-and-mobile.webp",
    "/hero-cards.webp",
    "/app-dashboard.webp",
    "/smartphone-bezel.webp",
    "/api/creator-badge",
  ],
}
