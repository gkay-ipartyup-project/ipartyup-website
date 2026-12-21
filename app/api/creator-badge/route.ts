import { NextResponse, type NextRequest } from "next/server"
import { readFile } from "node:fs/promises"
import path from "node:path"
import type { OverlayOptions } from "sharp"
import { SUPABASE_PUBLIC_URL } from "@/lib/constants"

export const runtime = "nodejs"

const CANVAS_SIZE = 240
const AVATAR_SIZE = 154
const MAX_UPSTREAM_BYTES = 4 * 1024 * 1024
const FETCH_TIMEOUT_MS = 6000

// Strictly pinned server-side to Gkay Karim's admin client profile (never exposed to browser)
const CREATOR_PROFILE_ID = "aaa336fd-d246-4ac2-8325-119b2aac9328"

const ALLOWED_IMAGE_HOSTS = new Set([
  "ohsiwpkykkgmaxsivhzp.supabase.co",
  "cdniparty.ipartyup.party",
])

const ALLOWED_REQUEST_EXACT_HOSTS = new Set(["ipartyup.party", "localhost", "127.0.0.1"])
const ALLOWED_REQUEST_SUFFIXES = [".ipartyup.party", ".vercel.app"]

const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9oc2l3cGt5a2tnbWF4c2l2aHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzMjMyNjEsImV4cCI6MjA4Njg5OTI2MX0.Qpwr6C53oIGjCfqNhBneVQm93kzfB8IQcdnzVA5zD9I"

interface FrameLayout {
  mode: "ring" | "badge"
  shape: "circle" | "square"
  scale: number
  offsetX: number
  offsetY: number
  strokeEnabled: boolean
  strokeWidth: number
  strokeColor: string
}

interface CreatorBridgePayload {
  avatarBase64?: string | null
  frameBase64?: string | null
  frameLayout?: Partial<FrameLayout> | null
}

const DEFAULT_FRAME_LAYOUT: FrameLayout = {
  mode: "ring",
  shape: "circle",
  scale: 1.32,
  offsetX: 0,
  offsetY: 0,
  strokeEnabled: true,
  strokeWidth: 3,
  strokeColor: "#090a0b",
}

function isAllowedRequestSource(rawUrl: string | null, requestHost: string | null): boolean {
  if (!rawUrl) return true
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    const reqHost = (requestHost || "").split(":")[0].toLowerCase()
    if (reqHost && host === reqHost) return true
    if (ALLOWED_REQUEST_EXACT_HOSTS.has(host)) return true
    return ALLOWED_REQUEST_SUFFIXES.some((suffix) => host.endsWith(suffix))
  } catch {
    return false
  }
}

function isAllowedUpstreamImageUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== "https:") return null
    if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) return null
    if (/\.(?:mp4|webm|mov|mkv|m4v)(?:$|\?)/i.test(parsed.pathname)) return null
    return parsed.toString()
  } catch {
    return null
  }
}

async function fetchBoundedBytes(url: string, headers?: Record<string, string>): Promise<Buffer | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(url, {
      headers,
      signal: controller.signal,
      cache: "no-store",
      redirect: "error",
    })
    if (!res.ok) return null
    const len = Number(res.headers.get("content-length") || "0")
    if (len > MAX_UPSTREAM_BYTES) return null
    const arr = new Uint8Array(await res.arrayBuffer())
    if (arr.byteLength === 0 || arr.byteLength > MAX_UPSTREAM_BYTES) return null
    return Buffer.from(arr)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function fetchFromCreatorEdgeFunction(): Promise<{
  avatarBuffer: Buffer | null
  frameBuffer: Buffer | null
  layout: FrameLayout
  hasFrame: boolean
} | null> {
  const secret = (process.env.WEBSITE_CREATOR_SECRET || "").trim()
  if (!secret) return null

  const endpoint = `${SUPABASE_PUBLIC_URL.replace(/\/+$/, "")}/functions/v1/website-creator-avatar`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(endpoint, {
      method: "GET",
      headers: {
        "X-Website-Creator-Secret": secret,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
      redirect: "error",
    })
    if (!res.ok) return null
    const data = (await res.json()) as CreatorBridgePayload
    const avatarBuffer =
      typeof data.avatarBase64 === "string" && data.avatarBase64.length > 0
        ? Buffer.from(data.avatarBase64, "base64")
        : null
    const frameBuffer =
      typeof data.frameBase64 === "string" && data.frameBase64.length > 0
        ? Buffer.from(data.frameBase64, "base64")
        : null

    const raw = data.frameLayout || {}
    const strokeColor =
      typeof raw.strokeColor === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.strokeColor.trim())
        ? raw.strokeColor.trim()
        : DEFAULT_FRAME_LAYOUT.strokeColor

    const layout: FrameLayout = {
      mode: raw.mode === "badge" ? "badge" : "ring",
      shape: raw.shape === "square" ? "square" : "circle",
      scale:
        typeof raw.scale === "number" && Number.isFinite(raw.scale)
          ? Math.max(0.5, Math.min(1.55, raw.scale))
          : DEFAULT_FRAME_LAYOUT.scale,
      offsetX:
        typeof raw.offsetX === "number" && Number.isFinite(raw.offsetX)
          ? Math.max(-40, Math.min(40, raw.offsetX))
          : 0,
      offsetY:
        typeof raw.offsetY === "number" && Number.isFinite(raw.offsetY)
          ? Math.max(-40, Math.min(40, raw.offsetY))
          : 0,
      strokeEnabled: typeof raw.strokeEnabled === "boolean" ? raw.strokeEnabled : true,
      strokeWidth:
        typeof raw.strokeWidth === "number" && Number.isFinite(raw.strokeWidth)
          ? Math.max(1, Math.min(10, Math.round(raw.strokeWidth)))
          : 3,
      strokeColor,
    }

    return {
      avatarBuffer,
      frameBuffer,
      layout,
      hasFrame: Boolean(frameBuffer),
    }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function fetchLivePublicStaticAvatar(): Promise<Buffer | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const queryUrl = `${SUPABASE_PUBLIC_URL.replace(/\/+$/, "")}/rest/v1/profiles?select=avatar_static_url,avatar_url&id=eq.${CREATOR_PROFILE_ID}&limit=1`
    const res = await fetch(queryUrl, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
      redirect: "error",
    })
    if (!res.ok) return null
    const rows = (await res.json()) as Array<{
      avatar_static_url?: string | null
      avatar_url?: string | null
    }>
    const row = Array.isArray(rows) ? rows[0] : null
    if (!row) return null

    // Prefer full-res static avatar_url when it's a static image (not video), else fall back to avatar_static_url
    const candidate =
      isAllowedUpstreamImageUrl(row.avatar_url) ||
      isAllowedUpstreamImageUrl(row.avatar_static_url)
    if (!candidate) return null
    return await fetchBoundedBytes(candidate)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function readLocalAsset(relPath: string): Promise<Buffer> {
  return readFile(path.join(process.cwd(), "public", relPath))
}

function buildAvatarMaskSvg(size: number, shape: "circle" | "square"): Buffer {
  const r = shape === "square" ? Math.round(size * 0.22) : size / 2
  const svg =
    shape === "square"
      ? `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${size}" height="${size}" rx="${r}" ry="${r}" fill="#fff"/></svg>`
      : `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${r}" cy="${r}" r="${r}" fill="#fff"/></svg>`
  return Buffer.from(svg)
}

function buildStrokeRingSvg(size: number, shape: "circle" | "square", width: number, color: string): Buffer {
  const half = width / 2
  const svg =
    shape === "square"
      ? `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect x="${half}" y="${half}" width="${size - width}" height="${size - width}" rx="${Math.round(size * 0.22)}" ry="${Math.round(size * 0.22)}" fill="none" stroke="${color}" stroke-width="${width}"/></svg>`
      : `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - half}" fill="none" stroke="${color}" stroke-width="${width}"/></svg>`
  return Buffer.from(svg)
}

async function compositeFlattenedCreatorBadge(
  avatarRaw: Buffer,
  frameRaw: Buffer | null,
  layout: FrameLayout
): Promise<{ body: Buffer; contentType: string }> {
  try {
    const sharpMod = await import("sharp")
    const sharp = sharpMod.default

    // Force strictly static first frame (pages: 1, animated: false) so animated avatars/frames are NEVER served
    const maskSvg = buildAvatarMaskSvg(AVATAR_SIZE, layout.shape)
    const avatarBase = await sharp(avatarRaw, { animated: false, pages: 1 })
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "attention" })
      .ensureAlpha()
      .composite([{ input: maskSvg, blend: "dest-in" }])
      .png()
      .toBuffer()

    const avatarOffset = Math.round((CANVAS_SIZE - AVATAR_SIZE) / 2)
    const layers: OverlayOptions[] = [
      { input: avatarBase, left: avatarOffset, top: avatarOffset },
    ]

    if (layout.strokeEnabled && layout.strokeWidth > 0) {
      const strokeSvg = buildStrokeRingSvg(
        AVATAR_SIZE,
        layout.shape,
        layout.strokeWidth,
        layout.strokeColor
      )
      layers.push({ input: strokeSvg, left: avatarOffset, top: avatarOffset })
    }

    if (frameRaw) {
      const rawFrameDim = Math.round(AVATAR_SIZE * layout.scale)
      const frameDim = Math.max(24, Math.min(CANVAS_SIZE, rawFrameDim))
      const frameLayer = await sharp(frameRaw, { animated: false, pages: 1 })
        .resize(frameDim, frameDim, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .ensureAlpha()
        .png()
        .toBuffer()

      const dx = Math.round((layout.offsetX / 100) * AVATAR_SIZE)
      const dy = Math.round((layout.offsetY / 100) * AVATAR_SIZE)
      const left = Math.round((CANVAS_SIZE - frameDim) / 2 + dx)
      const top = Math.round((CANVAS_SIZE - frameDim) / 2 + dy)

      layers.push({ input: frameLayer, left, top })
    } else {
      // Crisp iPartyUp green creator ring if Gkay unequipped all frames
      const creatorRing = buildStrokeRingSvg(AVATAR_SIZE + 8, layout.shape, 3, "#1ed765")
      layers.push({
        input: creatorRing,
        left: avatarOffset - 4,
        top: avatarOffset - 4,
      })
    }

    const webp = await sharp({
      create: {
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite(layers)
      .webp({ quality: 90, effort: 4 })
      .toBuffer()

    return { body: webp, contentType: "image/webp" }
  } catch {
    // Pure zero-native-binary static fallback (never returns 500, zero external URLs)
    const mimeOf = (buf: Buffer) => {
      if (buf[0] === 0x89 && buf[1] === 0x50) return "image/png"
      if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg"
      if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) return "image/webp"
      return "image/png"
    }
    const avatarOff = Math.round((CANVAS_SIZE - AVATAR_SIZE) / 2)
    const cx = CANVAS_SIZE / 2
    const r = AVATAR_SIZE / 2
    const clip =
      layout.shape === "square"
        ? `<rect x="${avatarOff}" y="${avatarOff}" width="${AVATAR_SIZE}" height="${AVATAR_SIZE}" rx="${Math.round(AVATAR_SIZE * 0.22)}"/>`
        : `<circle cx="${cx}" cy="${cx}" r="${r}"/>`
    const avatarUri = `data:${mimeOf(avatarRaw)};base64,${avatarRaw.toString("base64")}`
    let overlay = `<circle cx="${cx}" cy="${cx}" r="${r + 2}" fill="none" stroke="#1ed765" stroke-width="3"/>`
    if (frameRaw) {
      const dim = Math.max(24, Math.min(CANVAS_SIZE, Math.round(AVATAR_SIZE * layout.scale)))
      const left = Math.round((CANVAS_SIZE - dim) / 2 + (layout.offsetX / 100) * AVATAR_SIZE)
      const top = Math.round((CANVAS_SIZE - dim) / 2 + (layout.offsetY / 100) * AVATAR_SIZE)
      const frameUri = `data:${mimeOf(frameRaw)};base64,${frameRaw.toString("base64")}`
      overlay = `<image href="${frameUri}" x="${left}" y="${top}" width="${dim}" height="${dim}" preserveAspectRatio="xMidYMid meet"/>`
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_SIZE}" height="${CANVAS_SIZE}" viewBox="0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}"><defs><clipPath id="c">${clip}</clipPath></defs><image href="${avatarUri}" x="${avatarOff}" y="${avatarOff}" width="${AVATAR_SIZE}" height="${AVATAR_SIZE}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)"/>${overlay}</svg>`
    return { body: Buffer.from(svg, "utf8"), contentType: "image/svg+xml" }
  }
}

export async function GET(request: NextRequest) {
  const secFetchDest = (request.headers.get("sec-fetch-dest") || "").toLowerCase()
  const secFetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase()
  const referer = request.headers.get("referer")
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")

  if (
    secFetchDest === "document" ||
    secFetchDest === "iframe" ||
    secFetchDest === "embed" ||
    secFetchDest === "object" ||
    secFetchSite === "cross-site" ||
    !isAllowedRequestSource(referer, host) ||
    !isAllowedRequestSource(origin, host)
  ) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noimageindex",
      },
    })
  }

  try {
    let avatarBuffer: Buffer | null = null
    let frameBuffer: Buffer | null = null
    let layout: FrameLayout = { ...DEFAULT_FRAME_LAYOUT }

    // 1. Prefer authenticated Edge Function bridge (supports Gkay Karim's live static equipped avatar + Vault static frame)
    const bridge = await fetchFromCreatorEdgeFunction()
    if (bridge) {
      avatarBuffer = bridge.avatarBuffer
      frameBuffer = bridge.frameBuffer
      layout = bridge.layout
    } else {
      // 2. Fallback before WEBSITE_CREATOR_SECRET is connected: live static uploaded avatar of Gkay Karim + crisp creator ring (never wrong frame)
      avatarBuffer = await fetchLivePublicStaticAvatar()
      frameBuffer = null
    }

    if (!avatarBuffer) {
      avatarBuffer = await readLocalAsset("screen/gkay-avatar.webp")
    }

    const rendered = await compositeFlattenedCreatorBadge(avatarBuffer, frameBuffer, layout)

    return new NextResponse(new Uint8Array(rendered.body), {
      status: 200,
      headers: {
        "Content-Type": rendered.contentType,
        "Cache-Control": "public, max-age=30, s-maxage=120, stale-while-revalidate=300",
        "Cross-Origin-Resource-Policy": "same-origin",
        "X-Robots-Tag": "noimageindex, nofollow",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        Vary: "Sec-Fetch-Site, Sec-Fetch-Dest, Referer",
      },
    })
  } catch {
    return new NextResponse("Unable to render creator badge", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    })
  }
}
