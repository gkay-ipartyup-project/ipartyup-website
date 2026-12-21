"use client"
import Link from "next/link"
import { Frame, Intro } from '@/components/frame'
import { useLanguage } from '@/lib/language-context'
export default function NotFound(){
  const {isArabic:ar}=useLanguage()
  return <Frame><Intro art={<img src="/cinema/slate.webp" alt="" width="240" height="240"/>} label="404" title={ar?"لم أجد الصفحة.":"This room is empty."} copy={ar?"ربما تغيّر الرابط.":"The page may have moved or the link may be incomplete."}/><div className="wrap actions base-pad"><Link className="action green" href="/">{ar?"الرئيسية":"Back home"}</Link><Link className="textlink" href="/support">{ar?"الدعم":"Support"}</Link></div></Frame>
}
