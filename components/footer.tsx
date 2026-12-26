"use client"
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUp, ArrowUpRight, Globe, Send } from "lucide-react"
import { Logo } from './logo'
import { useLanguage } from '@/lib/language-context'
import { TELEGRAM_COMMUNITY_URL, TELEGRAM_LIBRARY_URL, GOOGLE_PLAY_URL } from '@/lib/constants'
import { policies, supportEmail } from '@/lib/storefront'
import { supabase, type FooterSocial } from '@/lib/supabase'

function socialLabel(platform: string) {
  switch (platform.toLowerCase().trim()) {
    case "twitter":
    case "x":
      return "Twitter"
    case "instagram":
      return "Instagram"
    case "youtube":
      return "YouTube"
    case "telegram":
      return "Telegram"
    case "discord":
      return "Discord"
    case "tiktok":
      return "TikTok"
    case "github":
      return "GitHub"
    case "facebook":
      return "Facebook"
    case "linkedin":
      return "LinkedIn"
    case "threads":
      return "Threads"
    case "twitch":
      return "Twitch"
    default:
      return platform.charAt(0).toUpperCase() + platform.slice(1)
  }
}

function SocialGlyph({ platform }: { platform: string }) {
  switch (platform.toLowerCase().trim()) {
    case "twitter":
    case "x":
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49a2.75 2.75 0 0 0-1.94 1.95C1.93 8.92 1.93 12 1.93 12s0 3.08.49 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95c.49-1.73.49-4.81.49-4.81s0-3.08-.49-4.81ZM10 15.1V8.9l5.25 3.1L10 15.1Z" />
        </svg>
      )
    case "telegram":
      return <Send size={14} aria-hidden="true" />
    case "discord":
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.9-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.3 18.3 0 0 0-5.46 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04A19.7 19.7 0 0 0 3.68 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.12c.13-.1.25-.2.37-.3a.07.07 0 0 1 .08-.01c3.93 1.8 8.18 1.8 12.06 0a.07.07 0 0 1 .08.01c.12.1.25.2.37.3a.08.08 0 0 1-.01.12c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.1c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      )
    default:
      return <Globe size={14} aria-hidden="true" />
  }
}

export function PolicyLinks() {
  const { isArabic: ar } = useLanguage()
  return <>{Object.entries(policies).map(([id, labels])=><Link key={id} href={"/"+id}>{labels[ar?1:0]}</Link>)}</>
}
export function Footer() {
  const { isArabic: ar } = useLanguage()
  const [socials, setSocials] = useState<FooterSocial[]>([])
  useEffect(()=>{
    const controller = new AbortController()
    const normalizedTelegram = TELEGRAM_COMMUNITY_URL.replace(/\/+$/, "").toLowerCase()
    void supabase.from("footer_socials").select("*").eq("visible",true).order("order_index",{ascending:true})
      .abortSignal(controller.signal).then(({data})=>{
        if(data && !controller.signal.aborted) {
          setSocials(
            data.filter((s) => {
              const clean = (s.url || "").trim().replace(/\/+$/, "").toLowerCase()
              return /^https:\/\//i.test(clean) && clean !== normalizedTelegram
            })
          )
        }
      })
    return ()=>controller.abort()
  },[])
  return <footer className="end"><div className="wrap">
    <div className="end-grid">
      <div className="signature"><Link href="/" aria-label={ar?"الصفحة الرئيسية":"iPartyUp home"} className="footer-brand-link"><Logo className="footer-brand"/></Link>
        <h3>{ar?"شاهدوا معاً،":"Watch together,"}<br/>{ar?"مهما بَعُدت المسافات.":"even when apart."}</h3>
        <a className="join" href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer"><Send size={17} aria-hidden="true"/>{ar?"انضم إلى مجتمع تيليجرام":"Join Telegram Community"} <ArrowUpRight size={16} aria-hidden="true"/></a>
        {socials.length > 0 && (
          <div className="networks">
            {socials.map(s=>(
              <a key={s.id} href={s.url} rel="noopener noreferrer" target="_blank" aria-label={socialLabel(s.platform)}>
                <SocialGlyph platform={s.platform}/>
                <span>{socialLabel(s.platform)}</span>
              </a>
            ))}
          </div>
        )}
      </div>
      <div><h3>{ar?"استكشف":"Explore"}</h3>
        <Link href="/#features">{ar?"المزايا":"Features"}</Link>
        <Link href="/rave-alternative">{ar?"مقارنة تطبيقات المشاهدة":"Compare watch party apps"}</Link>
        <Link href="/pricing">{ar?"الأسعار":"Pricing"}</Link>
        <Link href="/checkout">{ar?"شراء Premium":"Checkout"}</Link>
        <Link href="/download">{ar?"تحميل":"Download"}</Link>
        <Link href="/updates">{ar?"التحديثات":"Updates"}</Link>
        <Link href="/about">{ar?"عن التطبيق":"About"}</Link>
        <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer">Google Play</a>
      </div>
      <div><h3>{ar?"مساعدة وتواصل":"Help & community"}</h3>
        <Link href="/how-to-watch-together">{ar?"دليل المشاهدة معاً":"Watch party guide"}</Link>
        <Link href="/support">{ar?"الدعم والتواصل":"Support & contact"}</Link>
        <Link href="/#faq">{ar?"الأسئلة الشائعة":"FAQs"}</Link>
        <Link href="/#studio">{ar?"تجربة الزينة":"Profile studio"}</Link>
        <a href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">{ar?"مجتمع تيليجرام":"Telegram community"}</a>
        <a href={TELEGRAM_LIBRARY_URL} target="_blank" rel="noopener noreferrer">{ar?"مكتبة تيليجرام":"Telegram library"}</a>
        {supportEmail && <a dir="ltr" href={"mailto:"+supportEmail}>{supportEmail}</a>}
      </div>
      <div><h3>{ar?"السياسات":"Policies"}</h3><PolicyLinks/></div>
    </div>
    <div className="signoff"><span dir="ltr" aria-label="iPartyUp">iParty<b>Up</b></span><button type="button" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} title={ar?"للأعلى":"Back to top"} aria-label={ar?"للأعلى":"Back to top"}><ArrowUp/></button></div>
    <div className="credit"><span>© {new Date().getFullYear()} iPartyUp · {ar?"تطوير Gkay (مطوّر مستقل)":"Built & operated by Gkay"}</span>
    <span>{ar?"بيانات العناوين من":"Metadata by"} <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">TMDB</a> &amp; <a href="https://www.thetvdb.com/" target="_blank" rel="noopener noreferrer">TheTVDB</a>.</span></div>
  </div></footer>
}
