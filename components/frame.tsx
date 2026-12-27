"use client"
import { FREE_ROOM_LIMIT } from '@/lib/room-plans'
import { Navbar } from './navbar'
import { Footer } from './footer'
import { useLanguage } from '@/lib/language-context'
import { ArrowRight, Download } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from "next/navigation"
import type { ReactNode } from 'react'

export function Frame({children}: {children: ReactNode}) {
  const {dir} = useLanguage()
  const path=usePathname()
  const view=path==="/"?"home":path?.split("/")[1]||"other"
  return <div className="site" data-view={view} dir={dir}><Navbar/><main id="main">{children}</main><Footer/></div>
}
export function Intro({label,title,copy,art}: {label:string;title:ReactNode;copy?:ReactNode;art?:ReactNode}) {
  return <div className="wrap pagehead"><div><p className="eyebrow">{label}</p><h1>{title}</h1>{copy&&<p className="lede">{copy}</p>}</div>{art}</div>
}
export function DownloadLink() {
  const {isArabic:ar}=useLanguage()
  return <Link className="action green" href="/download"><Download size={19}/>{ar?"حمّل التطبيق مجاناً":"Download for free"}</Link>
}
export function Callout(){
  const {isArabic:ar} = useLanguage()
  return <section className="callout"><div className="wrap">
    <div><h2>{ar?"جاهز لسهرة الفيلم؟":"Who’s coming tonight?"}</h2>
    <p>{ar?`ادعُ أصدقاءك إلى غرفة مجانية تتسع لـ ${FREE_ROOM_LIMIT} شخصاً.`:`Host a free watch party for up to ${FREE_ROOM_LIMIT} people.`}</p></div>
    <Link href="/download" className="action green">{ar?"حمّل iPartyUp":"Get iPartyUp"} <ArrowRight className="arrow" size={19}/></Link>
  </div></section>
}
