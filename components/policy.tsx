"use client"
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Truck, RotateCcw, FileText, ShieldCheck, Wallet, CalendarOff, ChevronDown, Mail } from 'lucide-react'
import { Frame } from './frame'
import { useLanguage } from '@/lib/language-context'
import { policies, policyUpdated, supportEmail, type Policy } from '@/lib/storefront'
import { copy } from '@/lib/policies'

const icons={terms:FileText,privacy:ShieldCheck,refund:Wallet,return:RotateCcw,cancellation:CalendarOff,delivery:Truck}
export function PolicyPage({id}:{id:Policy}){
  const {isArabic:ar}=useLanguage()
  const lang=ar?1:0
  const [active,setActive]=useState(0)
  const Icon=icons[id]
  const chapters=copy[id].map(entry=>entry[lang])
  useEffect(()=>{
    const all=Array.from(document.querySelectorAll(".document section"))
    let pending=0
    function read(){
      if(pending)return
      pending=requestAnimationFrame(()=>{
        const last=all.filter(el=>el.getBoundingClientRect().top<innerHeight*.33).length
        setActive(Math.max(0,last-1))
        pending=0
      })
    }
    read()
    window.addEventListener("scroll",read,{passive:true})
    return ()=>{window.removeEventListener("scroll",read);cancelAnimationFrame(pending)}
  },[id,ar])
  const contents=<nav aria-label={ar?"المحتويات":"On this page"}>{chapters.map(([heading],i)=><a key={i} href={"#part-"+(i+1)} aria-current={active===i?"location":undefined}>{heading}</a>)}</nav>
  return <Frame><div className="wrap policy base-pad">
    <div className="paper-heading"><Icon strokeWidth={1.6}/><div><p className="eyebrow">{ar?"سياسات iPartyUp":"iPartyUp policies"}</p>
      <h1>{policies[id][lang]}</h1>
      <p className="policy-meta">{ar?`آخر تحديث: ${policyUpdated[1]} · يُدار بواسطة Gkay (مطوّر مستقل)`:`Last updated: ${policyUpdated[0]} · Operated independently by Gkay (iPartyUp)`}</p>
    </div></div>
    <nav className="shelf" aria-label={ar?"السياسات":"Policies"}>{Object.entries(policies).map(([key,name])=><Link key={key} href={'/'+key} aria-current={id===key?'page':undefined}>{name[lang]}</Link>)}</nav>
    <div className="reading">
      <aside><h3><BookOpen size={18}/>{ar?"في هذه الصفحة":"On this page"}</h3>{contents}</aside>
      <details><summary>{ar?"في هذه الصفحة":"On this page"} <ChevronDown/></summary>{contents}</details>
      <article className="document">{chapters.map(([heading,body],i)=><section id={"part-"+(i+1)} key={i}>
          <h2><small>{String(i+1).padStart(2,'0')}</small>{heading}</h2><p>{body}</p>
      </section>)}
        <div className="actions policy-contact">
          <Link href="/support" className="textlink">{ar?'صفحة الدعم والتواصل':'Support & contact'} <ArrowRight className="arrow" size={18}/></Link>
          {supportEmail && <a dir="ltr" href={"mailto:"+supportEmail} className="textlink"><Mail size={16} aria-hidden="true"/>{supportEmail}</a>}
        </div>
      </article>
    </div>
  </div></Frame>
}
