"use client"

import React from "react"
import Link from "next/link"
import type { RichDoc, RichDocMark, RichDocNode } from "@/lib/supabase"

export function cleanPunctuation(text: string): string {
  return text.replace(/\s*—\s*/g, " - ").replace(/\s*–\s*/g, " - ")
}

export function richDocToPlainText(doc: RichDoc | null | undefined): string {
  if (!doc || !Array.isArray(doc.content)) return ""
  const parts: string[] = []
  const walk = (node: RichDocNode) => {
    if (!node) return
    if (node.type === "text" && typeof node.text === "string") {
      parts.push(node.text)
    } else if (node.type === "hardBreak") {
      parts.push(" ")
    } else if (Array.isArray(node.content)) {
      node.content.forEach(walk)
      if (node.type === "paragraph" || node.type === "heading" || node.type === "listItem") {
        parts.push(" ")
      }
    }
  }
  doc.content.forEach(walk)
  return cleanPunctuation(parts.join("").replace(/\s+/g, " ").trim())
}

export function hasRichDocContent(doc: RichDoc | null | undefined): boolean {
  if (!doc || !Array.isArray(doc.content) || doc.content.length === 0) return false
  const walk = (node: RichDocNode): boolean => {
    if (!node) return false
    if (node.type === "text" && typeof node.text === "string" && node.text.trim().length > 0) {
      return true
    }
    if (node.type === "image" && typeof node.attrs?.src === "string" && /^https?:\/\//i.test(node.attrs.src.trim())) {
      return true
    }
    if (Array.isArray(node.content)) {
      return node.content.some(walk)
    }
    return false
  }
  return doc.content.some(walk)
}

function normalizeBrandColor(color: unknown): string | undefined {
  if (typeof color !== "string" || !color.trim()) return undefined
  const c = color.trim().toLowerCase()
  if (c === "#1ed760" || c === "#1db954") return "#1ed765"
  return color.trim()
}

function isSafeExternalHref(href: unknown): href is string {
  if (typeof href !== "string") return false
  const trimmed = href.trim()
  if (/^mailto:/i.test(trimmed)) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
  } catch {
    return false
  }
}

function mapInternalAppHref(href: unknown): string | null {
  if (typeof href !== "string") return null
  const trimmed = href.trim()
  if (!/^ipartyup:\/\//i.test(trimmed)) return null
  const route = trimmed.replace(/^ipartyup:\/\//i, "").replace(/^\/+|\/+$/g, "").toLowerCase()
  if (!route) return "/"
  if (route.includes("pricing") || route.includes("upgrade") || route.includes("premium")) return "/pricing"
  if (route.includes("download")) return "/download"
  if (route.includes("support") || route.includes("feedback") || route.includes("report")) return "/support"
  if (route.includes("about")) return "/about"
  if (route.includes("profile") || route.includes("store") || route.includes("studio") || route.includes("token")) return "/#studio"
  if (route.includes("room") || route.includes("feature") || route.includes("watch")) return "/#features"
  if (route.includes("archive") || route.includes("changelog") || route.includes("release") || route.includes("update")) return "/updates#history"
  return "/download"
}

interface RenderCallbacks {
  onImageClick?: (src: string, alt?: string) => void
}

function renderMarks(
  rawText: string,
  marks: RichDocMark[] | undefined,
  keyPrefix: string
): React.ReactNode {
  const text = cleanPunctuation(rawText)
  if (!marks || marks.length === 0) return text

  let node: React.ReactNode = text
  marks.forEach((mark, idx) => {
    const key = `${keyPrefix}-m${idx}`
    switch (mark.type) {
      case "bold":
        node = <strong key={key} className="font-semibold text-white">{node}</strong>
        break
      case "italic":
        node = <em key={key}>{node}</em>
        break
      case "underline":
        node = <u key={key}>{node}</u>
        break
      case "strike":
        node = <s key={key}>{node}</s>
        break
      case "code":
        node = (
          <code
            key={key}
            className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-[#1ed765]"
          >
            {node}
          </code>
        )
        break
      case "highlight": {
        const bg = typeof mark.attrs?.color === "string" && mark.attrs.color.trim() ? mark.attrs.color.trim() : "rgba(30, 215, 101, 0.2)"
        node = (
          <mark key={key} style={{ backgroundColor: bg, color: "inherit", borderRadius: "4px", padding: "0 3px" }}>
            {node}
          </mark>
        )
        break
      }
      case "textStyle": {
        const color = normalizeBrandColor(mark.attrs?.color)
        const style: React.CSSProperties = {}
        if (color) style.color = color
        if (typeof mark.attrs?.backgroundColor === "string" && mark.attrs.backgroundColor.trim()) {
          style.backgroundColor = mark.attrs.backgroundColor.trim()
        }
        node = (
          <span key={key} style={style}>
            {node}
          </span>
        )
        break
      }
      case "link": {
        const href = mark.attrs?.href
        const internalPath = mapInternalAppHref(href)
        if (internalPath) {
          node = (
            <Link
              key={key}
              href={internalPath}
              className="text-[#1ed765] underline underline-offset-2 hover:text-[#4de087]"
            >
              {node}
            </Link>
          )
        } else if (isSafeExternalHref(href)) {
          const isMail = /^mailto:/i.test(href.trim())
          node = (
            <a
              key={key}
              href={href.trim()}
              target={isMail ? undefined : "_blank"}
              rel={isMail ? undefined : "noopener noreferrer"}
              className="text-[#1ed765] underline underline-offset-2 hover:text-[#4de087]"
            >
              {node}
            </a>
          )
        }
        break
      }
      default:
        break
    }
  })
  return node
}

function alignmentStyle(attrs: Record<string, unknown> | undefined): React.CSSProperties | undefined {
  const align = attrs?.textAlign
  if (align === "center" || align === "right" || align === "justify") {
    return { textAlign: align }
  }
  return undefined
}

function renderNode(node: RichDocNode, key: string, cb: RenderCallbacks): React.ReactNode {
  switch (node.type) {
    case "text":
      return (
        <React.Fragment key={key}>
          {renderMarks(node.text ?? "", node.marks, key)}
        </React.Fragment>
      )
    case "hardBreak":
      return <br key={key} />
    case "horizontalRule":
      return <hr key={key} className="my-4 border-0 border-t border-white/10" />
    case "paragraph": {
      const children = (node.content ?? []).map((child, idx) =>
        renderNode(child, `${key}-p${idx}`, cb)
      )
      return (
        <p key={key} className="leading-relaxed" style={alignmentStyle(node.attrs)}>
          {children.length > 0 ? children : "\u00A0"}
        </p>
      )
    }
    case "heading": {
      const children = (node.content ?? []).map((child, idx) =>
        renderNode(child, `${key}-h${idx}`, cb)
      )
      return (
        <h4 key={key} className="font-bold text-white leading-snug" style={alignmentStyle(node.attrs)}>
          {children}
        </h4>
      )
    }
    case "bulletList":
      return (
        <ul key={key} className="list-disc ps-5 space-y-1">
          {(node.content ?? []).map((child, idx) =>
            renderNode(child, `${key}-ul${idx}`, cb)
          )}
        </ul>
      )
    case "orderedList":
      return (
        <ol key={key} className="list-decimal ps-5 space-y-1">
          {(node.content ?? []).map((child, idx) =>
            renderNode(child, `${key}-ol${idx}`, cb)
          )}
        </ol>
      )
    case "listItem":
      return (
        <li key={key}>
          {(node.content ?? []).map((child, idx) =>
            renderNode(child, `${key}-li${idx}`, cb)
          )}
        </li>
      )
    case "blockquote":
      return (
        <blockquote
          key={key}
          className="border-s-2 border-[#1ed765] ps-4 text-white/80 italic my-3"
        >
          {(node.content ?? []).map((child, idx) =>
            renderNode(child, `${key}-bq${idx}`, cb)
          )}
        </blockquote>
      )
    case "codeBlock":
      return (
        <pre key={key} className="my-3 overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-sm text-white/90">
          <code>
            {(node.content ?? []).map((child, idx) =>
              renderNode(child, `${key}-cb${idx}`, cb)
            )}
          </code>
        </pre>
      )
    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src.trim() : ""
      if (!src || !/^https?:\/\//i.test(src)) return null
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : ""
      if (cb.onImageClick) {
        return (
          <button
            key={key}
            type="button"
            className="release-media-btn my-3"
            onClick={() => cb.onImageClick?.(src, alt)}
            aria-label={alt ? `View full image: ${alt}` : "View full image"}
          >
            <img src={src} alt={alt} loading="lazy" decoding="async" />
          </button>
        )
      }
      return <img key={key} src={src} alt={alt} loading="lazy" decoding="async" className="my-3 rounded-xl border border-white/10" />
    }
    case "container": {
      const accent = typeof node.attrs?.accent === "string" && /^#[0-9a-f]{3,8}$/i.test(node.attrs.accent.trim())
        ? node.attrs.accent.trim()
        : "#1ed765"
      return (
        <div
          key={key}
          className="my-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
          style={{ borderInlineStart: `3px solid ${accent}` }}
        >
          {(node.content ?? []).map((child, idx) =>
            renderNode(child, `${key}-ct${idx}`, cb)
          )}
        </div>
      )
    }
    default:
      if (node.content) {
        return (
          <React.Fragment key={key}>
            {node.content.map((child, idx) => renderNode(child, `${key}-n${idx}`, cb))}
          </React.Fragment>
        )
      }
      return null
  }
}

export function RichNoteRenderer({
  doc,
  className = "",
  onImageClick,
}: {
  doc: RichDoc
  className?: string
  onImageClick?: (src: string, alt?: string) => void
}) {
  const nodes = doc.content ?? []
  return (
    <div className={className}>
      {nodes.map((node, idx) => renderNode(node, `root-${idx}`, { onImageClick }))}
    </div>
  )
}

/**
 * Renders plain-string release note items cleanly.
 * If an item begins with a short "Title: description" prefix, highlights
 * the title in brand green #1ed765 to match TipTap-authored notes.
 */
export function PlainNoteItem({ text }: { text: string }) {
  const cleaned = cleanPunctuation(text)
  const colonIdx = cleaned.indexOf(":")
  if (colonIdx > 0 && colonIdx <= 90) {
    const title = cleaned.slice(0, colonIdx + 1)
    const rest = cleaned.slice(colonIdx + 1)
    return (
      <p className="leading-relaxed">
        <strong className="font-semibold text-[#1ed765]">{title}</strong>
        <span>{rest}</span>
      </p>
    )
  }
  return <p className="leading-relaxed">{cleaned}</p>
}
