"use client"
import {useState,useEffect, useCallback} from "react"
import {Download, ArrowUpRight, RefreshCw, ChevronDown} from "lucide-react"
import Link from "next/link"
import { Frame } from "./frame"
import { useLanguage } from "@/lib/language-context"
import { TELEGRAM_COMMUNITY_URL,GOOGLE_PLAY_URL,SUPABASE_PUBLIC_URL } from "@/lib/constants"
import type {LatestDownloads} from "@/lib/public-data"

function version(v?:string|null){return v ? "v"+v.replace(/^v/i,"") : ""}
export function DownloadClient({initialData}:{initialData:LatestDownloads|null}){
  const {isArabic:ar}=useLanguage()
  const [data,setData]=useState(initialData)
  const [checking,setChecking]=useState(!initialData)
  const [device,setDevice]=useState("")
  useEffect(()=>{
    const ua=navigator.userAgent
    setDevice(/Android/i.test(ua)?"android":/iPhone|iPad/i.test(ua)?"ios":/Windows/i.test(ua)?"windows":/Macintosh/i.test(ua)?"macos":"")
  },[])
  const [failure,setFailure]=useState(false)
  const reload=useCallback(async ()=>{
    setChecking(true)
    try{
      const res=await fetch(SUPABASE_PUBLIC_URL.replace(/\/$/,"")+"/functions/v1/website-download",{cache:"no-store",signal:AbortSignal.timeout(8000)})
      if(!res.ok) throw Error()
      const json=await res.json()
      if(!json||typeof json!=="object"||!("windows" in json||"macos" in json))throw Error()
      setData(json);setFailure(false)
    }catch{setFailure(true)}finally{setChecking(false)}
  },[])
  useEffect(()=>{
    if(!initialData?.windows?.url || !initialData.macos?.url)void reload()
  },[initialData,reload])
  const list=[
    {id:"windows",name:"Windows",logo:"windows",info:data?.windows},
    {id:"macos",name:"macOS",logo:"apple-logo",info:data?.macos},
    {id:"android",name:"Android",logo:"android",info:{url:GOOGLE_PLAY_URL,version:data?.android_base_version||data?.latest_version,published_at:null,size:null}},
    {id:"ios",name:"iOS",logo:"apple-logo",info:null}
  ]
  return <Frame><section className="wrap get-app">
    <div><p className="eyebrow">{ar?"التنزيلات":"Downloads"}</p>
    <h1>{ar?<>حمّل <span dir="ltr" className="brand-word">iParty<b>Up</b></span></>:<>Get<br/><span dir="ltr" className="brand-word">iParty<b>Up</b></span></>}</h1>
    <p className="lede">{ar?"استخدم الحساب نفسه على الكمبيوتر والهاتف.":"Use the same account on your phone and desktop."}</p>
    <div className="on">{list.slice(0,3).map(({id,name,logo})=><a key={id} href={"#"+id}><img width="21" height="21" alt="" src={"/"+logo+".webp"}/>{name}</a>)}</div></div>
    <img src="/laptop-and-mobile.webp" width="620" height="356" alt={ar?"التطبيق على الهاتف والكمبيوتر":"iPartyUp on desktop and phone"}/>
  </section>
  <section className="wrap base-pad">
    <div className="list-heading"><h2>{ar?"اختر نظامك":"Choose your platform"}</h2><Link className="textlink" href="/updates">{ar?"ما الجديد؟":"Release notes"} <ArrowUpRight size={17}/></Link></div>
    {failure&&<div role="status" className="notice">{data?(ar?"تعذر تحديث الإصدارات. آخر الإصدارات المتاحة أدناه.":"Couldn’t refresh builds. Showing the last available details."):(ar?"لم أتمكن من تحميل روابط الكمبيوتر.":"Couldn’t reach the desktop download service.")} <button onClick={reload} disabled={checking}><RefreshCw size={16}/> {ar?"إعادة المحاولة":"Retry"}</button></div>}
    <div className="builds">{list.map(({id,name,logo,info})=>{
      const url=info?.url && /^https:\/\//i.test(info.url)?info.url:null
      const v=version(info?.version)
      const release=info?.published_at&&Number.isFinite(Date.parse(info.published_at))?new Date(info.published_at).toLocaleDateString(ar?"ar":"en",{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"}):""
      const hasUpdate=v && data?.latest_version && version(data.latest_version).localeCompare(v,"en",{numeric:true})>0
      return <div className="build" data-device={device===id} id={id} key={id}>
        <img width="38" height="38" src={'/'+logo+'.webp'} alt=""/>
        <div><h3>{name}</h3>{device===id&&id!=="ios"&&<small>{ar?"جهازك":"Your device"}</small>}<span>{id==='ios'?(ar?'قريباً. نعلن عن الإطلاق أولاً على تيليجرام.':'Coming soon. Get the launch news on Telegram first.'):url?[v,release,info?.size?(info.size/1048576).toFixed(1)+' MB':null,id==='android'?'Google Play':''].filter(Boolean).join(' · '):checking?(ar?'جار التحقق':'Checking…'):(ar?'غير متاح الآن':'Currently unavailable')}</span>
        {hasUpdate&&<small>{ar?'تحديث داخل التطبيق':'In-app update'} · {version(data.latest_version)}</small>}</div>
        {id==="ios"&&<a className="action bordered" href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={17}/>{ar?"تيليجرام":"Telegram"}</a>}
        {url&&<a className={device===id?"action green":"action bordered"} aria-label={(ar?"تحميل ":"Download ")+name} href={url} {...(id==='android'?{target:"_blank",rel:"noreferrer"}:{download:true})}>{id==='android'?<><ArrowUpRight size={17}/>Google Play</>:<><Download size={17}/>{ar?'تحميل':'Download'}</>}</a>}
      </div>
    })}</div>
    {!failure&&<button className="refresh builds-refresh" onClick={reload} disabled={checking}><RefreshCw size={16}/>{checking?(ar?"جار التحقق":"Checking…"):(ar?"تحقق من الإصدارات":"Check for new builds")}</button>}
    <details className="installer"><summary>{ar?"هل ظهر تحذير عند التثبيت؟":"Seeing an installer warning?"}<ChevronDown size={20}/></summary>
      <p>{ar?"قد لا يحمل برنامج التثبيت توقيعاً رقمياً. تحقق من المصدر والإصدار قبل فتحه. إذا لم تكن متأكداً، أوقف التثبيت وتواصل معي.":"Some desktop builds may be unsigned. Check the source and version before opening the installer. If you’re unsure, stop the installation and contact me."} <Link className="textlink" href="/support">{ar?"الدعم":"Get help"}</Link></p>
    </details>
  </section></Frame>
}
