"use client"
import { useLanguage } from "@/lib/language-context"
import { TELEGRAM_COMMUNITY_URL } from "@/lib/constants"
import { Logo } from "./logo"
export default function UnderConstruction({launchDate}:{launchDate:string}) {
  const {isArabic:ar}=useLanguage()
  return <main className="site downtime" dir={ar?"rtl":"ltr"}><Logo/><img width="208" height="208" src="/studio/box.webp" alt=""/>
    <h1>{ar?"سأعود قريباً.":"Back soon."}</h1><p>{ar?"أجري بعض التحسينات على الموقع.":"I’m making a few changes to iPartyUp."}</p>
    {launchDate && Number.isFinite(Date.parse(launchDate)) && <time dateTime={launchDate}>{new Date(launchDate).toLocaleString(ar?'ar':'en')}</time>}
    <a className="action green" href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">{ar?"مجتمع تيليجرام":"Visit Telegram"}</a>
  </main>
}
