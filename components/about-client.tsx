"use client"
import { TELEGRAM_COMMUNITY_URL } from "@/lib/constants"
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import { Frame, Callout } from './frame'

export function AboutClient(){
  const {isArabic:ar}=useLanguage()
  return <Frame><div className="wrap story">
    <div>
      <div className="author"><img width="76" height="76" src="/screen/host.webp" alt=""/><div><b>Gkay</b><span>{ar?"مؤسس ومطوّر iPartyUp":"Creator of iPartyUp"}</span></div></div><p className="eyebrow">{ar?'عن iPartyUp':'About iPartyUp'}</p>
      <h1>{ar?<>فيلم واحد،<br/><em>بيوت مختلفة.</em></>:<>One movie.<br/><em>Different homes.</em></>}</h1>
      <p className="lede">{ar?'أطوّر iPartyUp بمفردي حتى لا تمنع المسافات الأصدقاء من قضاء سهرة معاً.':'I’m the solo developer behind iPartyUp. I built it for friends who still want a movie night, even when they live miles apart.'}</p>
      <p>{ar?'أحياناً تكون ضحكة صديقك في منتصف المشهد أجمل ما في الفيلم. لهذا جمعت المشاهدة والمحادثة الصوتية والتفاعلات في غرفة واحدة.':'Sometimes the best part of a film is hearing your friend laugh halfway through a scene. That’s why the player, voice chat and reactions share one room.'}</p>
      <p>{ar?'أقرأ الملاحظات بنفسي. أخبرني بما ينقص التطبيق أو تابع آخر ما أضفته.':'I read your feedback myself. Tell me what would make your next watch party better, or see what I’ve been working on.'}</p>
      <div className="actions"><Link className="action green" href="/support">{ar?'تواصل معي':'Get in touch'}</Link><Link className="textlink" href="/updates">{ar?'آخر التحديثات':'Latest updates'} ↗</Link></div>
    </div>
    <div className="story-phone"><video width="288" height="640" poster="/screen/demo.webp" src="/app-video.mp4" aria-label={ar?'جولة في التطبيق':'Mobile app tour'} controls muted playsInline preload="none"/></div>
  </div>
    <section className="wrap letter">
      <img loading="lazy" width="460" height="300" src="/cinema/rooftop-phone.webp" alt=""/>
      <div><p className="eyebrow">{ar?"المجتمع":"Community"}</p>
        <h2>{ar?"ماذا سنشاهد الليلة؟":"What’s on tonight?"}</h2>
        <p>{ar?"انضم إلى مجتمع iPartyUp على تيليجرام وشارك اقتراحاتك وتابع أخبار الإصدارات.":"Join the iPartyUp community on Telegram to trade recommendations, share ideas and follow new releases."}</p>
        <a className="textlink" href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">{ar?"انضم إلى المجتمع":"Join the community"} ↗</a>
      </div>
    </section><Callout/></Frame>
}
