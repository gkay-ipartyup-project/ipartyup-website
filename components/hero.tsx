"use client"
import { FREE_ROOM_LIMIT } from "@/lib/room-plans"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, ArrowUpRight, CirclePlay, X, Crown, Check, ChevronRight, UsersRound, AudioLines, MessagesSquare } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { DownloadLink } from "./frame"
import { frames, Portrait, WatchRoom } from "./watch-room"

function formatPillVersion(raw?: string | null): string {
  const clean = (raw || "3.0.0").trim().replace(/^v/i, "")
  const parts = clean.split(".")
  if (parts.length === 3 && parts[2] === "0") return `${parts[0]}.${parts[1]}`
  return clean || "3.0"
}

export function Tour(){
  const {isArabic:ar}=useLanguage()
  const dialog=useRef<HTMLDialogElement>(null)
  const clip=useRef<HTMLVideoElement>(null)

  useEffect(()=>{
    const el=dialog.current
    if(!el)return
    if(typeof HTMLDialogElement!=='undefined' && 'closedBy' in HTMLDialogElement.prototype)return
    const onClick=(e:MouseEvent)=>{
      if(e.target!==el)return
      const rect=el.getBoundingClientRect()
      const inside=rect.top<=e.clientY && e.clientY<=rect.top+rect.height && rect.left<=e.clientX && e.clientX<=rect.left+rect.width
      if(!inside)el.close()
    }
    el.addEventListener("click",onClick)
    return ()=>el.removeEventListener("click",onClick)
  },[])

  return <>
    <button type="button" className="action bordered" onClick={()=>{dialog.current?.showModal();void clip.current?.play().catch(()=>{})}}><CirclePlay size={21}/>{ar?"شاهد الجولة":"Watch demo"}</button>
    <dialog className="demo" {...({closedby:"any"} as Record<string,string>)} aria-label={ar?"جولة في التطبيق":"Mobile app tour"} ref={dialog} onClose={()=>clip.current?.pause()}>
      <video width="540" height="1200" playsInline muted ref={clip} controls controlsList="nodownload noplaybackrate" disablePictureInPicture disableRemotePlayback onContextMenu={(e)=>e.preventDefault()} preload="none" src="/app-video.mp4?v=2" poster="/screen/demo.webp?v=2"/>
      <button type="button" aria-label={ar?"إغلاق":"Close"} onClick={()=>dialog.current?.close()}><X/></button>
    </dialog>
  </>
}
export function Hero({latestVersion,latestHeadline}:{latestVersion?:string|null;latestHeadline?:string|null}){
  const {isArabic:ar}=useLanguage()
  const [choice,pick]=useState(0)
  const [scene,change]=useState(0)
  const pillVer=formatPillVersion(latestVersion)
  const pillText=ar
    ? (pillVer==="3.0" ? "اكتشف تخصيص الملفات الشخصية" : `اطلع على الجديد في v${pillVer}`)
    : (pillVer==="3.0" ? "Meet the new profiles" : (latestHeadline?.trim() || `See what’s new in v${pillVer}`))
  const scenes=[["/studio/backdrop.webp","Midnight","منتصف الليل"],["/cinema/rooftop-1250.webp","Sunset","الغروب"],["/screen/orbit-720.webp","Orbit","المدار"]]
  const sources=[["iPartyUpMS",ar?"أفلام ومسلسلات":"Movies & TV"],["Anime",ar?"أنمي":"Anime"],["YT","YouTube"],["YTLive","YouTube Live"],["GDrive","Google Drive"]]
  const features=ar?[
    ["أنشئ غرفة","اختر فيلماً أو مسلسلاً أو أنمي أو رابط YouTube وشارك رمز الدعوة مع أصدقائك، مع خيار قفل الغرفة بكلمة مرور."],
    ["تحدّثوا معاً","فعّل المحادثة الصوتية مع تحكم بمستوى صوت كل صديق، أو اكتب في دردشة الغرفة وأرسل تفاعلات فورية."],
    ["شغّل للجميع","راقب حالة كل مشاهد من قائمة مستخدمي الغرفة، وأوقف التشغيل حتى يجهز الجميع، أو عيّن مضيفاً مشاركاً."]
  ]:[
    ["Start a private room","Pick a movie, series, anime or YouTube link and share a room code, with optional password protection."],
    ["Bring the banter","Talk over built-in voice chat with per-friend volume sliders, or type in live room chat and send instant reactions."],
    ["Press play for everyone","See who’s playing or buffering in Room Users, pause until everyone’s ready, or hand controls to a Co-Host."]
  ]
  return <>
    <section className="premiere">
      <div className="wrap">
        <div className="opening">
          <Link href="/updates" className="new"><span>{pillVer}</span>{pillText}<ChevronRight size={15} className="arrow"/></Link>
          <h1>{ar?<>سهرتكم، <em>بنفس اللحظة.</em></>:<>Movie night, <em>in sync.</em></>}</h1>
          <p className="lede">{ar?`شاهد الأفلام والمسلسلات والأنمي مع أصدقائك عبر iPartyUp. أنشئ غرفة مجانية لـ ${FREE_ROOM_LIMIT} شخصاً مع تشغيل متزامن ودردشة صوتية.`:`Watch movies, TV shows and anime together on iPartyUp. Host up to ${FREE_ROOM_LIMIT} people for free with synced playback and voice chat.`}</p>
          <div className="actions"><DownloadLink/><Tour/></div>
        </div>
        <WatchRoom frame={frames[choice][0]}/>
        <p className="hint"><CirclePlay size={17}/>{ar?"جرّب التشغيل وراقب حالة أصدقائك في الغرفة.":"Try the preview. Press play and watch your friends’ status change."}</p>
      </div>
    </section>
    <section className="wrap sources" aria-label={ar?"مصادر المشاهدة":"What you can watch"}>{sources.map(([icon,name])=><span key={icon}><img loading="lazy" src={"/studio/"+icon+".webp"} width="34" height="34" alt=""/>{name}</span>)}</section>
    <section className="wrap block-space how">
      <div><p className="eyebrow">{ar?"غرف المشاهدة":"Watch parties"}</p>
        <h2>{ar?<>مَن سيقول <em>«ثلاثة، اثنان…»؟</em></>:<>Skip the <em>countdown.</em></>}</h2>
        <div className="instructions">{features.map(([title,copy],i)=>{const Icon=[UsersRound,AudioLines,MessagesSquare][i];return <div key={i}><Icon/><div><h3>{title}</h3><p>{copy}</p></div></div>})}</div>
        <Link className="textlink" href="/how-to-watch-together">{ar?"كيف تشاهد مع أصدقائك خطوة بخطوة":"How to start a watch party"} <ArrowRight className="arrow" size={18}/></Link>
      </div>
      <div className="devices">
        <img src="/laptop-and-mobile.webp" alt={ar?"تطبيق iPartyUp على شاشات مختلفة":"iPartyUp on desktop and mobile"} loading="lazy" width="1200" height="689"/>
        <div className="on">{["Windows","macOS","Android"].map((os,i)=><Link key={os} href={"/download#"+os.toLowerCase()}><img src={"/"+["windows","apple-logo","android"][i]+".webp"} width="21" height="21" alt=""/>{os}</Link>)}</div>
      </div>
    </section>
    <section id="studio" className="studio"><div className="wrap">
      <div className="stylist"><p className="eyebrow">{ar?"تخصيص الملف الشخصي":"Profile studio"}</p>
        <h2>{ar?<>بصمتك <em>في كل غرفة.</em></>:<>Make it <em>yours.</em></>}</h2>
        <p>{ar?"اختر إطاراً وخلفية وشاهد إطارك في معاينة الغرفة أعلاه. أضف في التطبيق لافتة لاسمك وتأثيراً خاصاً بملفك.":"Match your avatar frame to a banner and see it in the room preview above. In the app, add a nameplate and a profile effect to finish your look."}</p>
        <h3>{ar?"الإطار":"Avatar frame"}</h3>
        <div className="picker">{frames.map(([id,name,title],i)=><button type="button" key={id} onClick={()=>pick(i)} aria-pressed={choice===i} aria-label={ar?title:name} title={ar?title:name}><img loading="lazy" width="68" height="68" src={"/studio/"+id+".webp"} alt=""/></button>)}</div>
        <h3>{ar?"الخلفية":"Backdrop"}</h3>
        <div className="picker backdrops">{scenes.map(([id,name,title],i)=><button type="button" key={id} onClick={()=>change(i)} aria-pressed={scene===i} aria-label={ar?title:name}><img loading="lazy" width="140" height="52" src={id} alt=""/>{scene===i&&<Check size={16}/>}</button>)}</div>
      </div>
      <div className="identity">
        <img width="700" height="260" loading="lazy" src={scenes[scene][0]} alt=""/>
        <div className="who"><Portrait frame={frames[choice][0]}/><div><strong>Luna<Crown size={20}/></strong><span>@luna</span></div></div>
        <p>{ar?"حلقة أخرى وننام 🌙":"Just one more episode 🌙"}</p>
        <div className="stats">{(ar?["المشاهدة","العناوين","المشاهدات","الأصدقاء"]:["Watched","Titles","Views","Friends"]).map((label,i)=><div key={i}><bdi>{["103h","231","9","13"][i]}</bdi>{label}</div>)}</div>
        <a href="#features" className="textlink">{ar?"شاهد الإطار في الغرفة":"See it in the room"}<ArrowUpRight size={18}/></a>
      </div>
    </div></section>
    <section className="wrap rewards">
      <img loading="lazy" src="/studio/gift.webp" width="460" height="460" alt=""/>
      <div><p className="eyebrow">Prime Tokens</p><h2>{ar?"زينة تستحق الانتظار.":"Save up for that frame."}</h2>
      <p>{ar?"اجمع رموز Prime داخل التطبيق بمرور الوقت واستخدمها لفتح إطارات ولافتات وزينة جديدة من متجر رموز Prime، مع إعلانات مكافآت اختيارية لكسب المزيد.":"Earn Prime Tokens over time and spend them on frames, banners and nameplates in the Prime Token Store. Optional rewarded ads help you collect more."}</p>
      <Link className="textlink" href="/pricing">{ar?"قارن الخطط":"Compare Free and Premium"} <ArrowRight className="arrow" size={18}/></Link></div>
    </section>
  </>
}
