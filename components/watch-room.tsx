"use client"
import { useEffect, useRef, useState } from "react"
import { Crown, Heart, Maximize, MessageCircle, Minimize, Pause, Play, Send, SkipForward, UsersRound, LoaderCircle } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { Logo } from "./logo"

export const frames = [
  ["aurora_ice_fox","Ice fox","الثعلب الثلجي"],["sakura","Sakura","الساكورا"],["cat_ear_headset","Headset","سماعات"],["black_hole","Black hole","الثقب الأسود"],["confetti_mint","Confetti","القصاصات"],["aurora","Aurora","الشفق"]
]
export function Portrait({person="pink",frame}:{person?:string;frame:string}){
  return <span className="portrait" data-protected-asset="true" aria-hidden="true"><img src={"/studio/"+person+".webp"} width="146" height="146" alt="" draggable={false}/><img className="decor" src={"/studio/"+frame+".webp"} width="160" height="160" alt="" draggable={false}/></span>
}
const shots=[
  ["rooftop","/cinema/rooftop-1250.webp","After sunset","بعد الغروب"],
  ["drift","/cinema/drift-1250.webp","Night drive","قيادة ليلية"],
  ["orbit","/screen/orbit-1400.webp","Into orbit","في المدار"],
  ["cafe","/studio/cafe.webp","The café","المقهى"]
]
const clock=(s:number)=>"0:"+String(s).padStart(2,"0")
export function WatchRoom({frame}:{frame:string}){
  const {isArabic:ar}=useLanguage()
  const [chat,setChat]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [seen,setSeen]=useState(false)
  const [time,setTime]=useState(4)
  const [loading,setLoading]=useState(true)
  const [expanded,expand]=useState(false)
  const [reaction,react]=useState(0)
  useEffect(()=>{
    if(!reaction)return
    const remove=setTimeout(()=>react(0),1550)
    return ()=>clearTimeout(remove)
  },[reaction])
  const [messages,send]=useState<string[]>([])
  const room=useRef<HTMLDivElement>(null)
  const maximize=useRef<HTMLButtonElement>(null)
  const log=useRef<HTMLDivElement>(null)
  const index=Math.floor(time/10)
  const [key,src,en,arabic]=shots[index]
  const label=ar?arabic:en
  const play=playing?(ar?"إيقاف مؤقت":"Pause room"):(ar?"تشغيل":"Play room")
  const zoom=expanded?(ar?"تصغير":"Exit expanded view"):(ar?"تكبير":"Expand preview")
  useEffect(()=>{
    const node=room.current
    if(!node)return
    const observer=new IntersectionObserver(([entry])=>setSeen(entry.isIntersecting))
    observer.observe(node)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    if(!playing||!seen)return
    const timer=setInterval(()=>setTime(t=>(t+1)%40),1000)
    return ()=>clearInterval(timer)
  },[playing,seen])
  useEffect(()=>{
    if(!playing)return
    setLoading(true)
    const id=setTimeout(()=>setLoading(false),1800)
    return ()=>clearTimeout(id)
  },[index,playing])
  useEffect(()=>{
    if(!expanded)return
    const main=room.current!
    const prev=document.documentElement.style.overflow
    document.documentElement.style.overflow="hidden"
    maximize.current?.focus()
    function exit(e:KeyboardEvent){
      if(e.key==="Escape")expand(false)
      if(e.key!=="Tab")return
      const keys=Array.from(main.querySelectorAll<HTMLElement>("button,input")).filter(el=>el.offsetWidth&&!el.hasAttribute("disabled"))
      const first=keys[0],last=keys[keys.length-1]
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
    }
    document.addEventListener("keydown",exit)
    return ()=>{document.removeEventListener("keydown",exit);document.documentElement.style.overflow=prev}
  },[expanded])
  useEffect(()=>{if(chat&&log.current)log.current.scrollTop=log.current.scrollHeight},[chat,messages])
  function toggle(){if(playing)setLoading(false);setPlaying(!playing)}
  const people=[["pink",frame,ar?"أنت":"You"],["ray","magic_portal_blue","Kai"],["max","black_hole","Nova"]]
  const talk=[ar?"الكل جاهز؟":"Everyone ready?",ar?"ثانية، ما زال يحمّل عندي":"One sec, still loading",...messages]
  return <div className="stage" id="features">
    <div className={"theatre"+(expanded?" expanded":"")} ref={room} role={expanded?"dialog":"region"} aria-modal={expanded||undefined} aria-label={ar?"تجربة غرفة المشاهدة":"Interactive room preview"}>
      <div className="window">
        <div className="chrome"><Logo/><span>{ar?"تجربة الغرفة":"Room preview"}</span><i aria-hidden="true"/></div>
        <div className="projection">
          <div className="members">
            <div className="tab-row">
              <button aria-pressed={!chat} onClick={()=>setChat(false)}><UsersRound/>{ar?"المشاهدون":"Room Users"}</button>
              <button aria-pressed={chat} onClick={()=>setChat(true)}><MessageCircle/>{ar?"دردشة":"Chat"}</button>
            </div>
            {chat?<div className="local-chat">
              <div ref={log} role="log">{talk.map((m,i)=><p key={i}><b>{people[i<2?i+1:0][2]}</b> <bdi>{m}</bdi></p>)}</div>
              <form onSubmit={e=>{e.preventDefault();const input=e.currentTarget.elements.namedItem("note") as HTMLInputElement
                const msg=input.value.trim();if(msg){send(last=>[...last.slice(-9),msg]);input.value=""}
              }}><input name="note" autoComplete="off" maxLength={90} placeholder={ar?"تجربة محلية فقط":"Local preview only"} aria-label={ar?"رسالة تجريبية":"Preview message"}/><button aria-label={ar?"إرسال":"Send preview"}><Send/></button></form>
            </div>:<div className="rows">{people.map(([person,ring,name],i)=>{
              const wait=i===2&&loading
              return <div className="member" key={person}><Portrait person={person} frame={ring}/><strong>{name}{!i&&<Crown aria-label={ar?"المضيف":"Host"}/>}</strong>
              <span className="activity">{wait?<><LoaderCircle/>{ar?"تحميل":"Buffering"}</>:playing?<><i/>{ar?"يشاهد":"Playing"}</>:<><Pause/>{ar?"متوقف":"Paused"}</>}</span></div>
            })}</div>}
            <div className="scene-list">
              <span>{ar?"المشاهد":"Scenes"}</span>
              <div>{shots.map(([id,,name,title],i)=><button key={id} onClick={()=>setTime(i*10)} aria-pressed={i===index} aria-label={ar?title:name}><img alt="" src={id==="cafe"?"/studio/cafe-still.webp":"/cinema/"+id+"-still.webp"} width="144" height="84"/></button>)}</div>
            </div>
          </div>
          <div className="player" dir="ltr">
            <button className="movie" onClick={()=>toggle()} aria-label={play}>
              <picture key={key}>{index<3&&<source media="(max-width:680px)" srcSet={"/cinema/"+key+"-phone.webp"}/>}<img width="1250" height="556" alt={label} src={src} fetchPriority="high" style={{animationPlayState:playing?"running":"paused"}}/></picture>
              {!playing&&<span><Play fill="currentColor"/></span>}
            </button>
            {reaction>0&&<span key={reaction} className="hearts" role="status" aria-label={ar?"تم إرسال قلب":"Heart sent"}><Heart/><Heart/><Heart/></span>}
            <div className="transport">
              <input aria-label={ar?"توقيت العرض":"Preview position"} type="range" min={0} max={39} value={time} style={{background:"linear-gradient(to right,var(--green) "+(time/39*100)+"%,#ffffff50 0)"}} onChange={e=>setTime(+e.target.value)}/>
              <button onClick={()=>toggle()} aria-label={play}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
              <button onClick={()=>setTime((index+1)%4*10)} aria-label={ar?"المشهد التالي":"Next scene"}><SkipForward/></button>
              <time>{clock(time)} / 0:40</time><bdi>{label}</bdi>
              <button aria-label={ar?"أرسل قلباً":"Send a heart"} onClick={()=>react(r=>r+1)}><Heart/></button>
              <button ref={maximize} aria-label={zoom} onClick={()=>expand(!expanded)}>{expanded?<Minimize/>:<Maximize/>}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
}
