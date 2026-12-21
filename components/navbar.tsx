"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Download, Globe2, Menu, X } from "lucide-react"
import { Logo } from "./logo"
import { useLanguage } from "@/lib/language-context"

export function Navbar() {
  const {isArabic: ar, setLanguage} = useLanguage()
  const loc = usePathname()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const bar = useRef<HTMLElement>(null)
  useEffect(()=>{
    const mast=bar.current
    function onScroll(){mast?.toggleAttribute("data-scrolled",window.scrollY>26)}
    onScroll()
    window.addEventListener("scroll",onScroll,{passive:true})
    return ()=>window.removeEventListener("scroll",onScroll)
  },[])
  const links = [
    ["/#features", "Features", "المزايا"], ["/pricing","Pricing","الأسعار"],
    ["/updates","Updates","التحديثات"], ["/about","About","عن التطبيق"],
    ["/support","Support","الدعم"],
  ]
  const down = ar ? "تحميل" : "Download"
  useEffect(()=>{
    if (!open) return
    function dismiss(e: KeyboardEvent) {
      if(e.key === "Escape") { setOpen(false); menu.current?.focus() }
    }
    function outside(e: Event) { if(!bar.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("keydown",dismiss)
    document.addEventListener("pointerdown",outside)
    document.addEventListener("focusin",outside)
    return ()=>{document.removeEventListener("keydown",dismiss);document.removeEventListener("pointerdown",outside);document.removeEventListener("focusin",outside)}
  },[open])
  return <header className="mast" ref={bar}>
    <a href="#main" className="skip">{ar?"انتقل إلى المحتوى":"Skip to content"}</a>
    <div className="wrap bar">
      <Link href="/" onClick={()=>setOpen(false)} aria-label={ar?"الصفحة الرئيسية":"iPartyUp home"}><Logo /></Link>
      <div className="bar-actions">
        <button className="lang" onClick={()=>setLanguage(ar?"en":"ar")} lang={ar?"en":"ar"}><Globe2 size={18}/>{ar?"English":"العربية"}</button>
        <Link href="/download" className="action green top-dl" onClick={()=>setOpen(false)}><Download size={17}/>{down}</Link>
        <button ref={menu} aria-label={open?(ar?"إغلاق":"Close menu"):(ar?"القائمة":"Open menu")} aria-expanded={open} aria-controls="menu" className="toggle" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
      <nav id="menu" className={open?"opened":""} aria-label={ar?"رئيسي":"Main"}>
        {links.map(([href,en,arabic])=><Link key={href} href={href} aria-current={loc===href?"page":undefined} onClick={()=>setOpen(false)}>{ar?arabic:en}</Link>)}
        <Link className="menu-dl" onClick={()=>setOpen(false)} href="/download">{down}</Link>
      </nav>
    </div>
  </header>
}
