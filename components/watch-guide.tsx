"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, CheckCircle, Info } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { COMPARISON, WATCH_GUIDE } from "@/lib/seo"
import styles from "./guides.module.css"

function DeviceCheck({ ar }: { ar: boolean }) {
  const [host, setHost] = useState("android")
  const [friend, setFriend] = useState("windows")
  const devices = [
    ["android", "Android"], ["windows", "Windows"], ["macos", "macOS"],
    ["ios", "iPhone / iPad"], ["linux", "Linux"], ["web", ar ? "متصفح فقط" : "Browser only"],
  ]
  const pair = [host, friend]
  const compatible = pair.every(id => ["android", "macos", "windows"].includes(id))
  const Status = compatible ? CheckCircle : Info
  const result = compatible ?
    (ar ? "يمكنكما المشاهدة معاً. ثبّتا التطبيق على الجهازين وشاركا رمز الغرفة." :
      "You can watch together. Install iPartyUp on both devices and share a room code.") :
    pair.includes("web") ?
      (ar ? "يمكنك تجربة الغرفة في المتصفح. للانضمام إلى غرفة حقيقية، استخدم التطبيق أو جرّب Watch2Gether لمشاهدة YouTube." :
        "The browser offers a room preview. To join a live room, use the app or try Watch2Gether for YouTube in a browser.") :
      (ar ? "يعمل iPartyUp حالياً على Android وWindows وmacOS. إذا تعذّر تغيير الجهاز، يدعم Rave نظامَي iOS وLinux." :
        "iPartyUp currently runs on Android, Windows and macOS. If you can’t switch devices, Rave supports iOS and Linux.")

  return <section className={styles.checker}>
    <h2>{ar ? "هل يعمل على جهازينا؟" : "Can we watch together?"}</h2>
    <div className={styles.pair}>
      {[ar ? "جهازك" : "Your device", ar ? "جهاز صديقك" : "Friend’s device"].map((label, i) =>
        <label key={label}>{label}
          <select value={pair[i]} onChange={event => (i ? setFriend : setHost)(event.target.value)}>
            {devices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>)}
    </div>
    <p role="status"><Status aria-hidden="true" size={20} />{result}</p>
    <Link className="textlink" href={compatible ? "/download#" + host : COMPARISON.path}>
      {compatible ? (ar ? "حمّل التطبيق لجهازك" : "Get the app for your device") :
        (ar ? "قارن تطبيقات المشاهدة" : "Compare watch party apps")} <ArrowRight className="arrow" size={17} />
    </Link>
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
          "ابدأ غرفة خاصة في iPartyUp وشارك الرمز مع صديقك وشغّل الفيلم لكما معاً. تتسع الغرفة المجانية لثلاثة أشخاص بمن فيهم المضيف، مع دردشة صوتية ونصية." :
          "Start a private iPartyUp room, send a code and press play for both of you. Free rooms include voice and text chat for up to three people, including the host."}</p>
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
      <Link href={COMPARISON.path} className="textlink">{ar ? "قارن بين iPartyUp وRave والتطبيقات الأخرى" : "Compare iPartyUp, Rave and other watch party apps"} <ArrowRight className="arrow" size={18}/></Link>
    </section>
  </article>
}
