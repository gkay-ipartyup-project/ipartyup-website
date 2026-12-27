"use client"

import { ArrowUpRight } from "lucide-react"
import { TELEGRAM_COMMUNITY_URL } from "@/lib/constants"
import { useLanguage } from "@/lib/language-context"
import styles from "./guides.module.css"

export function WhatsNext() {
  const { isArabic: ar } = useLanguage()
  const plans = ar ? [
    ["غرف Twitch", "ستتمكنون من متابعة بث صانع المحتوى المفضّل لديكم على Twitch معاً في غرفة متزامنة على iPartyUp."],
    ["تطبيق iOS", "إصدار iPhone وiPad قادم قريباً. سأعلن عن إطلاقه أولاً في مجتمع iPartyUp على تيليجرام، ثم على الموقع وحساباتنا الاجتماعية."],
    ["صور شخصية متحركة", "ستتمكن من اختيار صورة GIF أو مقطع فيديو من جهازك ليكون صورتك الشخصية."],
  ] : [
    ["Twitch rooms", "I’m working on synced Twitch rooms so you can watch your favorite streamers live with friends."],
    ["iPartyUp for iOS", "Coming soon for iPhone and iPad. I’ll announce the launch in the iPartyUp Telegram community first, then on this website and social media."],
    ["Animated avatars", "You’ll be able to use a GIF or a video of your own as your profile picture."],
  ]

  return <section className={styles.section} id="roadmap">
    <h2>{ar ? <>ما القادم في <em>iPartyUp؟</em></> : <>What’s next for <em>iPartyUp?</em></>}</h2>
    <p>{ar ?
      "أطوّر iPartyUp بمفردي. هذه بعض المزايا التي أخطط لإضافتها في الإصدارات المقبلة." :
      "I’m building iPartyUp on my own. Here’s what I’m working on for future releases."}</p>
    <div className={styles.plans}>
      {plans.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}
    </div>
    <a className="textlink" href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">
      {ar ? "انضم إلى مجتمع iPartyUp على تيليجرام" : "Join the iPartyUp Telegram community"} <ArrowUpRight size={18}/>
    </a>
  </section>
}
