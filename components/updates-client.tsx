"use client"
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Download, RefreshCw, X, ZoomIn } from 'lucide-react'
import Link from 'next/link'
import { Frame, Intro } from './frame'
import { useLanguage } from '@/lib/language-context'
import { GOOGLE_PLAY_URL } from '@/lib/constants'
import {
  isRichDoc,
  supabase,
  type AppUpdateRow,
  type ReleaseNoteMediaItem,
  type ReleaseNoteSection,
} from '@/lib/supabase'
import {
  RichNoteRenderer,
  PlainNoteItem,
  cleanPunctuation,
  hasRichDocContent,
  richDocToPlainText,
} from './rich-note-renderer'
import { ARABIC_RELEASE_NOTES_BY_VERSION, translateCategoryToArabic } from '@/lib/release-notes-ar'

interface HighlightSlide {
  tab: string
  title: string
  copy: string
  cta: string
  href: string
  image: string
  alt: string
}

interface LightboxImage {
  src: string
  alt: string
  caption?: string
}

function formatShortVersion(raw: string): string {
  const clean = raw.trim().replace(/^v/i, '')
  const parts = clean.split('.')
  if (parts.length === 3 && parts[2] === '0') {
    return `${parts[0]}.${parts[1]}`
  }
  return clean
}

function sanitizeAccent(color: string | null | undefined): string {
  const raw = (color || '').trim()
  if (/^#[0-9a-f]{3,8}$/i.test(raw)) return raw
  return '#1ed765'
}

function contrastOnHex(hex: string): string {
  const clean = hex.replace('#', '').trim()
  let r = 30, g = 215, b = 101
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16)
    g = parseInt(clean[1] + clean[1], 16)
    b = parseInt(clean[2] + clean[2], 16)
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16)
    g = parseInt(clean.slice(2, 4), 16)
    b = parseInt(clean.slice(4, 6), 16)
  }
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return '#000000'
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.52 ? '#000000' : '#ffffff'
}

function titleCase(str: string): string {
  const acronyms = new Set(['HD', '4K', 'UI', 'UX', 'TV', 'MACOS', 'IOS', 'OTA', 'API', 'SUB', 'DUB'])
  return str
    .trim()
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase()
      if (upper === 'MACOS') return 'macOS'
      if (upper === 'IOS') return 'iOS'
      if (acronyms.has(upper)) return upper
      if (/^[&/+,-]+$/.test(word)) return word
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    })
    .join(' ')
}

function shortTabFromCategory(raw: string, fallbackIndex: number, ar: boolean): string {
  const clean = cleanPunctuation(raw).trim()
  if (!clean) return ar ? `ميزة ${fallbackIndex + 1}` : `Highlight ${fallbackIndex + 1}`
  if (ar) {
    const translated = translateCategoryToArabic(clean)
    const firstPart = translated.split(/[،,&]/)[0]?.trim() || translated
    const words = firstPart.split(/\s+/)
    return words.slice(0, 2).join(' ')
  }
  const firstPart = clean.split(/[,&|/]/)[0]?.trim() || clean
  const words = firstPart.split(/\s+/).filter(Boolean)
  const trimmed = words.slice(0, words.length > 2 && words[0].length <= 6 ? 2 : 1).join(' ')
  return titleCase(trimmed || firstPart)
}

function firstLeadFromSection(section: ReleaseNoteSection): { title: string; summary: string } {
  const first = section.items?.[0]
  const raw = isRichDoc(first) ? richDocToPlainText(first) : typeof first === 'string' ? cleanPunctuation(first) : ''
  const colonIdx = raw.indexOf(':')
  if (colonIdx > 0 && colonIdx <= 68) {
    return {
      title: raw.slice(0, colonIdx).trim(),
      summary: raw.slice(colonIdx + 1).trim(),
    }
  }
  return { title: '', summary: raw }
}

function routeForSection(category: string, versionAnchor: string, ar: boolean): { href: string; cta: string } {
  const lower = category.toLowerCase()
  if (/profile|studio|decor|frame|token|store|cosmetic/.test(lower)) {
    return { href: '/#studio', cta: ar ? 'جرّب الزينة' : 'Try the studio' }
  }
  if (/room|playback|sync|watch|chat|voice/.test(lower)) {
    return { href: '/#features', cta: ar ? 'جرّب الغرفة' : 'Try the room' }
  }
  return { href: versionAnchor, cta: ar ? 'اقرأ التفاصيل' : 'Read release notes' }
}

function buildHighlights(latest: AppUpdateRow | undefined, ar: boolean): { eyebrow: string; slides: HighlightSlide[] } {
  const fallbackSlides: HighlightSlide[] = ar
    ? [
        {
          tab: 'الملف الشخصي',
          title: 'أسلوبك في كل غرفة',
          copy: 'جرّب الإطارات والخلفيات الجديدة وشاهد كيف يظهر ملفك لأصدقائك.',
          cta: 'جرّب الزينة',
          href: '/#studio',
          image: '/screen/profile.webp',
          alt: 'أسلوبك في كل غرفة',
        },
        {
          tab: 'المزامنة',
          title: 'مَن لا يزال يحمّل؟',
          copy: 'تعرف على حالة كل مشاهد عند الإيقاف أو التشغيل من قائمة مستخدمي الغرفة.',
          cta: 'جرّب الغرفة',
          href: '/#features',
          image: '/screen/room.webp',
          alt: 'مَن لا يزال يحمّل؟',
        },
      ]
    : [
        {
          tab: 'Profiles',
          title: 'Your look in every room',
          copy: 'Pair a new avatar frame with a backdrop and see how your profile looks to friends.',
          cta: 'Try the studio',
          href: '/#studio',
          image: '/screen/profile.webp',
          alt: 'Your look in every room',
        },
        {
          tab: 'Playback',
          title: 'Who’s still loading?',
          copy: 'See who’s playing, paused or buffering in Room Users, even when you’re the one pressing play.',
          cta: 'Try the room',
          href: '/#features',
          image: '/screen/room.webp',
          alt: 'Who’s still loading?',
        },
      ]

  if (!latest) {
    return { eyebrow: 'iPartyUp 3.0', slides: fallbackSlides }
  }

  const cleanVer = latest.version.replace(/^v/i, '')
  const shortVer = formatShortVersion(cleanVer)
  const eyebrow = `iPartyUp ${shortVer}`
  const anchor = `#v${cleanVer}`

  // Keep the curated bilingual v3.0.0 showcase while still letting every upcoming update auto-populate from Supabase.
  if (cleanVer === '3.0.0') {
    return { eyebrow, slides: fallbackSlides }
  }

  const sections = Array.isArray(latest.release_notes) ? latest.release_notes : []
  const mediaSections = sections.filter(
    (s) => Array.isArray(s.media) && s.media.some((m) => m?.url && /^https:\/\//i.test(m.url))
  )

  if (mediaSections.length > 0) {
    const slides: HighlightSlide[] = mediaSections.slice(0, 4).map((section, idx) => {
      const firstMedia = section.media!.find((m) => m?.url && /^https:\/\//i.test(m.url))!
      const rawCategory = isRichDoc(section.category_doc)
        ? richDocToPlainText(section.category_doc)
        : section.category || ''
      const { title: leadTitle, summary } = firstLeadFromSection(section)
      const { href, cta } = routeForSection(rawCategory, anchor, ar)
      const headline = leadTitle || (ar ? translateCategoryToArabic(rawCategory) : titleCase(rawCategory))
      const desc = (firstMedia.caption || '').trim() || summary || (ar ? 'تعرّف على أبرز التحسينات في هذا الإصدار.' : 'Explore what landed in this release.')
      return {
        tab: shortTabFromCategory(rawCategory, idx, ar),
        title: headline,
        copy: desc.length > 180 ? `${desc.slice(0, 177).trimEnd()}...` : desc,
        cta,
        href,
        image: firstMedia.url,
        alt: firstMedia.alt || headline,
      }
    })
    return { eyebrow, slides }
  }

  const hero = latest.changelog_meta?.hero_image
  const heroHeadline = (latest.changelog_meta?.headline || '').trim() || (ar ? `إصدار iPartyUp v${cleanVer}` : `What’s new in v${cleanVer}`)
  const introText = richDocToPlainText(latest.changelog_meta?.intro_doc)
  const firstSectionLead = sections[0] ? firstLeadFromSection(sections[0]) : { title: '', summary: '' }
  const copy = introText || firstSectionLead.summary || (ar ? 'إصدار جديد متوفر الآن على Windows وmacOS وAndroid.' : 'A new release is live now across Windows, macOS and Android.')

  return {
    eyebrow,
    slides: [
      {
        tab: ar ? 'أبرز الجديد' : 'Highlights',
        title: heroHeadline,
        copy: copy.length > 200 ? `${copy.slice(0, 197).trimEnd()}...` : copy,
        cta: ar ? 'حمّل الإصدار' : 'Download update',
        href: '/download',
        image: hero?.url && /^https:\/\//i.test(hero.url) ? hero.url : '/screen/profile.webp',
        alt: hero?.alt || heroHeadline,
      },
    ],
  }
}

function isEditorialSection(section: ReleaseNoteSection, itemCount: number): boolean {
  if (section.layout_style === 'editorial') return true
  if (section.layout_style === 'bullets') return false
  const cat = (section.category || '').toLowerCase()
  if (cat.includes('note from') || cat.includes('رسالة من')) return true
  return itemCount === 1
}

export function UpdatesClient({ initialUpdates }: { initialUpdates: AppUpdateRow[] | null }) {
  const { isArabic: ar } = useLanguage()
  const [tab, show] = useState(0)
  const [updates, setUpdates] = useState<AppUpdateRow[]>(initialUpdates ?? [])
  const [loading, setLoading] = useState(!initialUpdates)
  const [failed, setFailed] = useState(false)
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null)
  const lightboxRef = useRef<HTMLDialogElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const runQuery = (fields: string) =>
        supabase
          .from('app_updates')
          .select(fields)
          .eq('is_published', true)
          .order('published_at', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })
          .limit(20)
          .abortSignal(AbortSignal.timeout(7000))

      const core = 'id,version,release_notes,is_mandatory,is_published,published_at,created_at,publish_windows,publish_macos'
      let result = await runQuery(`${core},changelog_meta,publish_android`)
      if (result.error?.code === '42703' || result.error?.code === 'PGRST204') {
        result = await runQuery(core)
      }
      if (result.error) throw Error()
      setUpdates((result.data as unknown as AppUpdateRow[]) ?? [])
      setFailed(false)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!initialUpdates?.length) void load()
  }, [initialUpdates, load])

  const highlights = useMemo(() => buildHighlights(updates[0], ar), [updates, ar])
  const safeTab = tab < highlights.slides.length ? tab : 0
  const activeSlide = highlights.slides[safeTab] ?? highlights.slides[0]

  useEffect(() => {
    const dialog = lightboxRef.current
    if (!dialog) return
    if (lightbox) {
      if (!dialog.open) {
        try {
          dialog.showModal()
        } catch {
          dialog.setAttribute('open', '')
        }
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [lightbox])

  useEffect(() => {
    const dialog = lightboxRef.current
    if (!dialog) return
    const onClose = () => setLightbox(null)
    dialog.addEventListener('close', onClose)

    // Fallback light-dismiss for browsers without native <dialog closedby="any"> (e.g. Safari)
    let cleanupFallback: (() => void) | undefined
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const onClick = (event: MouseEvent) => {
        if (event.target !== dialog) return
        const rect = dialog.getBoundingClientRect()
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        if (!inside) dialog.close()
      }
      dialog.addEventListener('click', onClick)
      cleanupFallback = () => dialog.removeEventListener('click', onClick)
    }

    return () => {
      dialog.removeEventListener('close', onClose)
      cleanupFallback?.()
    }
  }, [])

  const openImage = useCallback((src: string, alt?: string, caption?: string) => {
    if (!src) return
    setLightbox({ src, alt: alt || '', caption })
  }, [])

  const renderMediaList = (media: ReleaseNoteMediaItem[] | undefined, layout?: 'full' | 'grid') => {
    const valid = (media ?? []).filter((m) => m?.url && /^https?:\/\//i.test(m.url))
    if (valid.length === 0) return null
    const grid = layout === 'grid' && valid.length > 1
    return (
      <div className={grid ? 'release-media release-media-grid' : 'release-media'}>
        {valid.map((img, i) => (
          <figure key={img.id || `${img.url}-${i}`}>
            <button
              type="button"
              className="release-media-btn"
              onClick={() => openImage(img.url, img.alt, img.caption)}
              aria-label={img.alt ? `${ar ? 'تكبير الصورة: ' : 'View full image: '}${img.alt}` : ar ? 'تكبير الصورة' : 'View full image'}
            >
              <img
                src={img.url}
                alt={img.alt || ''}
                width={img.width || undefined}
                height={img.height || undefined}
                loading="lazy"
                decoding="async"
              />
              <span className="release-media-zoom" aria-hidden="true">
                <ZoomIn size={15} />
              </span>
            </button>
            {img.caption && img.caption.trim() && <figcaption>{cleanPunctuation(img.caption.trim())}</figcaption>}
          </figure>
        ))}
      </div>
    )
  }

  return (
    <Frame>
      <Intro label={ar ? 'التحديثات' : 'Release notes'} title={ar ? <>ما <em>الجديد؟</em></> : <>What’s <em>new?</em></>} />
      <section className="wrap base-pad">
        {activeSlide && (
          <div className="highlights">
            <div>
              <p className="eyebrow" dir="ltr">{highlights.eyebrow}</p>
              {highlights.slides.length > 1 && (
                <div className="switch">
                  {highlights.slides.map((slide, i) => (
                    <button
                      type="button"
                      aria-pressed={safeTab === i}
                      key={`${slide.tab}-${i}`}
                      onClick={() => show(i)}
                    >
                      {slide.tab}
                    </button>
                  ))}
                </div>
              )}
              <h2>{activeSlide.title}</h2>
              <p>{activeSlide.copy}</p>
              <Link href={activeSlide.href} className="textlink">
                {activeSlide.cta}
                <ArrowUpRight size={18} />
              </Link>
            </div>
            <button
              type="button"
              className="highlights-media"
              onClick={() => openImage(activeSlide.image, activeSlide.alt)}
              aria-label={ar ? `تكبير: ${activeSlide.alt}` : `Zoom: ${activeSlide.alt}`}
            >
              <img width="1200" height="675" src={activeSlide.image} alt={activeSlide.alt} />
            </button>
          </div>
        )}

        <div className="list-heading" id="history">
          <h2>{ar ? 'سجل الإصدارات' : 'Release history'}</h2>
          <button type="button" disabled={loading} className="refresh" onClick={load}>
            <RefreshCw size={17} />
            {loading ? (ar ? 'جار التحديث' : 'Refreshing…') : ar ? 'تحديث' : 'Refresh'}
          </button>
        </div>

        {failed && (
          <p className="notice" role="status">
            {ar ? 'تعذر تحديث قائمة الإصدارات. يرجى المحاولة لاحقاً.' : 'Couldn’t refresh the release feed. Please try again later.'}
          </p>
        )}

        {!updates.length && !loading && !failed && (
          <p>{ar ? 'ستظهر الملاحظات هنا عند نشرها.' : 'Release notes will appear here when published.'}</p>
        )}

        {updates.map((row, index) => {
          const v = row.version.replace(/^v/i, '')
          const baseSections = Array.isArray(row.release_notes) ? row.release_notes : []
          const arOverride = row.release_notes_ar?.length ? row.release_notes_ar : ARABIC_RELEASE_NOTES_BY_VERSION[v]
          const usingArabic = ar && Boolean(arOverride?.length)
          const sections: ReleaseNoteSection[] = usingArabic
            ? arOverride!.map((sec, sIdx) => {
                const baseSec = baseSections[sIdx]
                const mergedMedia = sec.media?.length
                  ? sec.media
                  : baseSec?.media?.map((m, mIdx) => ({
                      ...m,
                      caption: sec.media?.[mIdx]?.caption ?? '',
                    }))
                return {
                  ...baseSec,
                  ...sec,
                  media: mergedMedia,
                  media_layout: sec.media_layout ?? baseSec?.media_layout,
                  accent_color: sec.accent_color ?? baseSec?.accent_color,
                  layout_style: sec.layout_style ?? baseSec?.layout_style,
                }
              })
            : baseSections

          const meta = row.changelog_meta ?? null
          const hero = meta?.hero_image?.url && /^https?:\/\//i.test(meta.hero_image.url) ? meta.hero_image : null
          const d = new Date(row.published_at ?? row.created_at)
          const displayDate =
            !ar && meta?.display_date?.trim()
              ? meta.display_date.trim()
              : !Number.isNaN(+d)
                ? d.toLocaleDateString(ar ? 'ar' : 'en', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    timeZone: 'UTC',
                  })
                : ''

          return (
            <article className="release" key={row.id} id={'v' + v}>
              <div>
                <h2 dir="ltr">v{v}</h2>
                {index === 0 && <b>{ar ? 'الأحدث' : 'Latest'}</b>}
                {displayDate && <time>{displayDate}</time>}
              </div>
              <div className="notes">
                {ar && !usingArabic && <small className="release-lang-note">الملاحظات متوفرة بالإنجليزية</small>}

                {hero && (
                  <figure className="release-hero">
                    <button
                      type="button"
                      className="release-media-btn"
                      onClick={() => openImage(hero.url, hero.alt, hero.caption)}
                      aria-label={hero.alt ? `${ar ? 'تكبير: ' : 'View banner: '}${hero.alt}` : ar ? 'تكبير الصورة' : 'View banner'}
                    >
                      <img
                        src={hero.url}
                        alt={hero.alt || `iPartyUp v${v}`}
                        width={hero.width || undefined}
                        height={hero.height || undefined}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                      <span className="release-media-zoom" aria-hidden="true">
                        <ZoomIn size={15} />
                      </span>
                    </button>
                    {hero.caption && hero.caption.trim() && <figcaption>{cleanPunctuation(hero.caption.trim())}</figcaption>}
                  </figure>
                )}

                {!usingArabic && hasRichDocContent(meta?.intro_doc) && meta?.intro_doc && (
                  <div className="release-intro">
                    <RichNoteRenderer doc={meta.intro_doc} onImageClick={(src, alt) => openImage(src, alt)} />
                  </div>
                )}

                {sections.map((s, i) => {
                  const accent = sanitizeAccent(s.accent_color)
                  const items = (s.items ?? []).filter((item) =>
                    isRichDoc(item) ? hasRichDocContent(item) : typeof item === 'string' && item.trim().length > 0
                  )
                  const editorial = isEditorialSection(s, items.length)
                  const badge = (s.badge_label || '').trim()

                  return (
                    <section key={i} className={editorial ? 'release-editorial' : undefined}>
                      <div className="noteheading-row">
                        {!usingArabic && isRichDoc(s.category_doc) ? (
                          <RichNoteRenderer doc={s.category_doc} className="noteheading" />
                        ) : (
                          <h3>{ar ? translateCategoryToArabic(s.category ?? '') : cleanPunctuation(s.category ?? '')}</h3>
                        )}
                        {badge && (
                          <span
                            className="release-badge"
                            style={{ backgroundColor: accent, color: contrastOnHex(accent) }}
                          >
                            {badge}
                          </span>
                        )}
                        <span className="noteheading-rule" style={{ backgroundColor: accent }} aria-hidden="true" />
                      </div>

                      {renderMediaList(s.media, s.media_layout)}

                      {items.length > 0 &&
                        (editorial ? (
                          <div className="editorial-body" dir={usingArabic ? 'rtl' : 'ltr'}>
                            {items.map((item, j) => (
                              <div key={j}>
                                {isRichDoc(item) ? (
                                  <RichNoteRenderer doc={item} onImageClick={(src, alt) => openImage(src, alt)} />
                                ) : (
                                  <p>{cleanPunctuation(typeof item === 'string' ? item : '')}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <ul
                            dir={usingArabic ? 'rtl' : 'ltr'}
                            style={{ ['--note-accent' as string]: accent }}
                          >
                            {items.map((item, j) => (
                              <li key={j}>
                                {isRichDoc(item) ? (
                                  <RichNoteRenderer doc={item} onImageClick={(src, alt) => openImage(src, alt)} />
                                ) : (
                                  <PlainNoteItem text={typeof item === 'string' ? item : ''} />
                                )}
                              </li>
                            ))}
                          </ul>
                        ))}
                    </section>
                  )
                })}

                {!usingArabic && hasRichDocContent(meta?.footer_doc) && meta?.footer_doc && (
                  <div className="release-footer">
                    <RichNoteRenderer doc={meta.footer_doc} onImageClick={(src, alt) => openImage(src, alt)} />
                  </div>
                )}

                {index === 0 && (
                  <div className="actions release-actions">
                    <Link href="/download" className="action green">
                      <Download size={17} />
                      {ar ? `تحميل v${v}` : `Download v${v}`}
                    </Link>
                    <a
                      href={GOOGLE_PLAY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action bordered"
                    >
                      Google Play <ArrowUpRight size={17} />
                    </a>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </section>

      <dialog
        ref={lightboxRef}
        className="release-lightbox"
        aria-label={lightbox?.alt || (ar ? 'معاينة الصورة' : 'Image preview')}
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {lightbox && (
          <div className="release-lightbox-body">
            <button
              type="button"
              className="release-lightbox-close"
              onClick={() => lightboxRef.current?.close()}
              aria-label={ar ? 'إغلاق الصورة' : 'Close image'}
            >
              <X size={20} />
            </button>
            <img src={lightbox.src} alt={lightbox.alt} />
            {(lightbox.caption || lightbox.alt) && <p>{cleanPunctuation(lightbox.caption || lightbox.alt)}</p>}
          </div>
        )}
      </dialog>
    </Frame>
  )
}
