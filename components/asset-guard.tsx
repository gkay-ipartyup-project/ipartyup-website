"use client"

import { useEffect } from "react"

const PROTECTED_SELECTOR = [
  "img",
  "picture",
  "video",
  "canvas",
  "svg",
  "[data-protected-asset]",
  ".author-badge",
  ".portrait",
  ".picker",
  ".identity",
  ".devices",
  ".rewards",
  ".letter",
  ".movie",
  ".scene-list",
  ".sources",
  ".highlights-media",
  ".release-media-btn",
  ".release-lightbox-body",
  ".get-app > img",
  ".story-phone",
  ".phone-3d-stage",
  ".status-art",
  ".ipu-logo",
].join(",")

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable
}

function isProtectedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  if (target.closest(PROTECTED_SELECTOR)) return true

  // Also block right-click on containers displaying background artwork (e.g. hero wall, callout poster wall)
  let node: Element | null = target
  for (let depth = 0; depth < 3 && node; depth++) {
    const bg = window.getComputedStyle(node).backgroundImage
    if (bg && bg.includes("url(")) return true
    node = node.parentElement
  }
  return false
}

export function AssetGuard() {
  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return
      if (isProtectedTarget(e.target)) {
        e.preventDefault()
      }
    }

    const onDragStart = (e: DragEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      if (
        target.matches("img, video, canvas, svg, picture") ||
        target.closest(PROTECTED_SELECTOR) ||
        target.querySelector("img, video, canvas, picture")
      ) {
        e.preventDefault()
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return
      const key = e.key.toLowerCase()
      // Block "Save Page As" shortcut so page assets aren't casually dumped
      if (key === "s") {
        e.preventDefault()
      }
    }

    const onCopy = (e: ClipboardEvent) => {
      if (isEditableTarget(e.target)) return
      const sel = window.getSelection()
      if (sel && sel.toString().trim().length > 0) return
      if (isProtectedTarget(e.target)) {
        e.preventDefault()
      }
    }

    document.addEventListener("contextmenu", onContextMenu, { capture: true })
    document.addEventListener("dragstart", onDragStart, { capture: true })
    document.addEventListener("keydown", onKeyDown, { capture: true })
    document.addEventListener("copy", onCopy, { capture: true })

    return () => {
      document.removeEventListener("contextmenu", onContextMenu, { capture: true })
      document.removeEventListener("dragstart", onDragStart, { capture: true })
      document.removeEventListener("keydown", onKeyDown, { capture: true })
      document.removeEventListener("copy", onCopy, { capture: true })
    }
  }, [])

  return null
}
