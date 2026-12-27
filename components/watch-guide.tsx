"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, ArrowUpRight, CheckCircle, Info } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { FREE_ROOM_LIMIT } from "@/lib/room-plans"
import { WATCH_GUIDE } from "@/lib/seo"
import { TELEGRAM_COMMUNITY_URL } from "@/lib/constants"
import { DevicePicker, hasApp, type Device } from "./device-picker"
import { WhatsNext } from "./whats-next"
import styles from "./guides.module.css"

function DeviceCheck({ ar }: { ar: boolean }) {
  const [host, setHost] = useState<Device>("android")
  const [friend, setFriend] = useState<Device>("windows")
  const pair = [host, friend]
  const compatible = pair.every(hasApp)
  const ios = pair.includes("ios")
  const browser = pair.includes("web")
  const Status = compatible ? CheckCircle : Info
  const result = compatible ?
    (ar ? "يمكنكما المشاهدة معاً. ثبّتا iPartyUp على الجهازين وشاركا رمز الغرفة." :
      "You can watch together. Install iPartyUp on both devices and share a room code.") :
    ios ?
      (ar ? "تطبيق iPartyUp لنظام iOS قادم قريباً. سأعلن عن إطلاقه أولاً في مجتمعنا على تيليجرام، ثم على الموقع وحساباتنا الاجتماعية. يمكنكما المشاهدة الآن على Android أو Windows أو macOS." :
        "iPartyUp for iOS is coming soon. I’ll announce the launch on Telegram first, then on this website and social media. You can watch now on Android, Windows or Mac.") :
    browser ?
      (ar ? "جرّب غرفة iPartyUp في متصفحك. للمشاهدة مع الأصدقاء، يحتاج كل منكما إلى التطبيق على Android أو Windows أو macOS." :
        "Try the iPartyUp room preview in your browser. To watch together, each of you needs the app on Android, Windows or Mac.") :
      (ar ? "إذا كنت تستخدم Linux، يمكنك تجربة الغرفة في المتصفح أو الانضمام من جهاز Android أو Windows أو macOS." :
        "On Linux, you can preview a room in your browser. To join your friend, use iPartyUp on an Android phone, Windows PC or Mac.")

  return <section className={styles.checker}>
    <h2>{ar ? "هل يعمل على جهازينا؟" : "Can we watch together?"}</h2>
    <div className={styles.pair}>
      <DevicePicker label={ar ? "جهازك" : "Your device"} value={host} onChange={setHost}/>
      <DevicePicker label={ar ? "جهاز صديقك" : "Friend’s device"} value={friend} onChange={setFriend}/>
    </div>
    <p role="status" aria-atomic="true"><Status aria-hidden="true" size={20} />{result}</p>
    {ios ?
      <a className="textlink" href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">
        {ar ? "انضم إلى مجتمع iPartyUp على تيليجرام" : "Join iPartyUp on Telegram"} <ArrowUpRight size={17}/>
      </a> :
      <Link className="textlink" href={compatible ? "/download#" + host : "/#features"}>
        {compatible ? (ar ? "حمّل التطبيق لجهازك" : "Get the app for your device") :
          (ar ? "جرّب غرفة iPartyUp" : "Preview an iPartyUp room")} <ArrowRight className="arrow" size={17} />
      </Link>}
  </section>
}

export function WatchGuide() {
  const { isArabic: ar } = useLanguage()
  const steps = ar ? [
    ["اختاروا ما ستشاهدونه", "بعد تثبيت التطبيق وتسجيل الدخول، يختار المضيف «Create a Room» من الصفحة الرئيسية ثم مصدر الفيديو. لحلقة أنمي، اتفقوا على رقم الحلقة واللغة قبل البدء."],
    ["اجعل الغرفة خاصة", "اختر «Private». يمكنك تعيين كلمة مرور خاصة بالغرفة أو إيقاف خيار «Require a password». اضغط على «Create Private Room»."],
    ["أرسل الرمز لصديقك", "اضغط على رمز الغرفة لنسخه وشاركه على الخاص. يختار صديقك «Join a Room» ويدخل الرمز المكوّن من ستة أحرف أو أرقام، ثم يضغط على «Continue» ويدخل كلمة مرور الغرفة إن طُلبت."],
    ["تأكد من استعداد الجميع", "افتح قائمة «Room Users». انتظر حتى ينتهي التحميل لدى الجميع ثم اضغط على زر التشغيل. إذا احتاج صديقك إلى استراحة، يمكن للمضيف أو المضيف المشارك إيقاف العرض للجميع."],
  ] : [
    ["Pick the video source", "Install iPartyUp and sign in on each device. On the host’s dashboard, select Create a Room and choose a source. For an anime night, agree on the episode and language before you start."],
    ["Make the room private", "Select Private. Set a room password or turn off Require a password, then choose Create Private Room."],
    ["Send your friend the code", "Tap the room code to copy it and send it privately. Your friend selects Join a Room, enters the six-character code and taps Continue. If prompted, enter the room password."],
    ["Check everyone is ready", "Open Room Users. Once everyone has finished buffering, press play. If someone needs a break, the host or co-host can pause the video for everyone."],
  ]

  return <article className={`wrap ${styles.guide}`}>
    <nav className={styles.crumbs} aria-label={ar ? "مسار الصفحة" : "Breadcrumb"}>
      <Link href="/">iPartyUp</Link><span aria-hidden="true">/</span>
      <span aria-current="page">{ar ? "دليل المشاهدة معاً" : WATCH_GUIDE.label}</span>
    </nav>
    <header className={styles.intro}>
      <div>
        <h1>{ar ? <>كيف نشاهد الأفلام <em>معاً عن بُعد؟</em></> :
          <>How to watch movies <em>together online</em></>}</h1>
        <p className="lede">{ar ?
          `ابدأ غرفة خاصة في iPartyUp وشارك الرمز مع أصدقائك. تتسع الغرفة المجانية لـ ${FREE_ROOM_LIMIT} شخصاً بمن فيهم المضيف، مع دردشة صوتية ونصية.` :
          `Start a private iPartyUp room, send a code and press play for everyone. Free rooms include voice and text chat for up to ${FREE_ROOM_LIMIT} people, including the host.`}</p>
      </div>
      <DeviceCheck ar={ar}/>
    </header>
    <section className={styles.section}>
      <h2>{ar ? "خطوات إنشاء غرفة خاصة" : "How to start a private watch party"}</h2>
      <ol className={styles.steps}>
        {steps.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}
      </ol>
    </section>
    <section className={styles.section}>
      <h2>{ar ? "قبل بدء العرض" : "Before you press play"}</h2>
      <div className={styles.scenarios}>
        <div>
          <h3>{ar ? "هل نحتاج إلى مكالمة منفصلة؟" : "Do we need a separate call?"}</h3>
          <p>{ar ?
            "استخدما المحادثة الصوتية داخل الغرفة. إذا كان الصوت يغطي الحوار، خفّض مستوى صوت صديقك أو استخدم سماعات لتقليل الصدى." :
            "Use the room’s voice chat. If talking drowns out the dialogue, lower your friend’s volume. Headphones help if your microphone picks up the film."}</p>
        </div>
        <div>
          <h3>{ar ? "ماذا لو لم يفتح الفيديو؟" : "What if only one of us can play it?"}</h3>
          <p>{ar ?
            "لفيديوهات YouTube وGoogle Drive، جرّبا الرابط على كل جهاز قبل بدء العرض. رمز الغرفة لا يمنح صلاحية الوصول إلى ملف خاص." :
            "For YouTube or Google Drive, try the link on each device first. A room code doesn’t give your friend access to a private file."}</p>
        </div>
      </div>
      <Link href="/#studio" className="textlink">{ar ? "جرّب إطارات صورتك وخلفيات ملفك" : "Try on avatar frames and profile backgrounds"} <ArrowRight className="arrow" size={18}/></Link>
    </section>
    <WhatsNext />
  </article>
}
