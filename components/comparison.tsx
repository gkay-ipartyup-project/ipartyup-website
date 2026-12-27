"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { ROOM_CAPACITY } from "@/lib/room-plans"
import { COMPARISON, WATCH_GUIDE } from "@/lib/seo"
import { DownloadLink } from "./frame"
import { Portrait, frames } from "./watch-room"
import { WhatsNext } from "./whats-next"
import styles from "./guides.module.css"

const looks = [
  { banner: "/studio/backdrop.webp", frame: "aurora_ice_fox" },
  { banner: "/cinema/rooftop-1250.webp", frame: "sakura" },
  { banner: "/screen/orbit-720.webp", frame: "black_hole" },
]

function ProfilePreview({ ar }: { ar: boolean }) {
  const [selected, select] = useState(0)
  const { frame, banner } = looks[selected]
  const label = (key: string) => frames.find(item => item[0] === key)?.[ar ? 2 : 1]
  return <div className={`identity ${styles.preview}`}>
    <img width="700" height="260" src={banner} alt=""/>
    <div className="who">
      <Portrait frame={frame}/>
      <div><strong>Luna</strong><span dir="ltr">@luna</span></div>
    </div>
    <div className={styles.looks}>
      <div>
        <strong>{ar ? "جرّب مظهراً" : "Try a look"}</strong>
        <span aria-live="polite">{label(frame)}</span>
      </div>
      <div role="group" aria-label={ar ? "جرّب إطارات وخلفيات الملف" : "Preview frames and banners"}>
        {looks.map((look, i) => <button key={look.frame} type="button"
          aria-label={label(look.frame)} aria-pressed={selected === i} onClick={() => select(i)}>
          <img width="56" height="56" src={"/studio/" + look.frame + ".webp"} alt=""/>
        </button>)}
      </div>
    </div>
  </div>
}

export function Comparison() {
  const { isArabic: ar } = useLanguage()
  return <article className={`wrap ${styles.guide}`}>
    <nav className={styles.crumbs} aria-label={ar ? "مسار الصفحة" : "Breadcrumb"}>
      <Link href="/">iPartyUp</Link><span aria-hidden="true">/</span>
      <span aria-current="page">{ar ? "لماذا iPartyUp؟" : COMPARISON.label}</span>
    </nav>
    <header className={styles.intro}>
      <div>
        <h1>{ar ? <>سهرتك مع الأصدقاء، <em>بلمستك.</em></> :
          <>Your watch party.<br/><em>Your style.</em></>}</h1>
        <p className="lede">{ar ?
          "تبحث عن بديل لـ Rave؟ شاهد الأفلام والأنمي بالتزامن مع أصدقائك عبر iPartyUp، وتحدثوا بالصوت في غرفة خاصة. اختر إطاراً لصورتك ولافتة لاسمك وتأثيراً لملفك يعكس ذوقك." :
          "Looking for a Rave alternative? Watch movies and anime in sync with friends on iPartyUp. Talk in a private room and give your profile a look of its own with avatar frames, nameplates and effects."}</p>
        <div className="actions"><DownloadLink/></div>
      </div>
      <ProfilePreview ar={ar}/>
    </header>
    <section className={styles.section}>
      <h2>{ar ? <>ماذا يقدّم لك <em>iPartyUp؟</em></> : <>Why choose <em>iPartyUp?</em></>}</h2>
      <p>{ar ?
        "إذا كنت تقارن بين تطبيقات مثل Rave وTeleparty وWatch2Gether، فجرّب هذه المزايا في iPartyUp قبل سهرتك القادمة." :
        "If you’re comparing watch party apps like Rave, Teleparty and Watch2Gether, here’s what you can do in iPartyUp today."}</p>
      <div className={styles.scenarios}>
        <div>
          <h3>{ar ? "من صورتك إلى توقيعك الخاص" : "Match your profile to your favorite show"}</h3>
          <p>{ar ?
            "امزج إطاراً لصورتك مع خلفية لملفك، وأضف تأثيراً خاصاً ولافتة لاسمك. استخدم رموز Prime لفتح زينة جديدة من المتجر." :
            "Pair a Sakura frame with a sunset banner, or try the Ice Fox against a night sky. Add a nameplate and a profile effect. Spend Prime Tokens in the store to unlock more decorations."}</p>
        </div>
        <div>
          <h3>{ar ? "شاهد بإطلالتك داخل الغرفة" : "Take your look into the room"}</h3>
          <p>{ar ?
            "جرّب إطارك في استوديو الملف الشخصي ثم شاهده بجانب أصدقائك في معاينة الغرفة. بدّل الخلفية حتى تجد ما يناسبك." :
            "Choose a frame in the profile studio and see it next to your friends in the room preview. You can try different frames and backgrounds here on the website before you download."}</p>
        </div>
        <div>
          <h3>{ar ? "سهرة فيلم عن بُعد" : "Plan a long-distance movie date"}</h3>
          <p>{ar ?
            "أنشئ غرفة خاصة وشارك الرمز مع شريكك. يمكنكما التحدث أثناء المشاهدة وخفض مستوى صوت المحادثة وقت الحوار، حتى لو كان أحدكما على Android والآخر على Mac." :
            "Send your partner a private room code. Talk during the opening credits and turn down the voice chat for quiet scenes, even if you’re on Android and they’re on a Mac."}</p>
        </div>
        <div>
          <h3>{ar ? "لا تفوّتوا لحظة من الأنمي" : "Watch the big reveal together"}</h3>
          <p>{ar ?
            "اختر حلقة مترجمة أو مدبلجة حسب المتاح. إذا توقّف المشغّل عند صديقك، افتح قائمة مستخدمي الغرفة وأوقف العرض للجميع حتى يكتمل التحميل." :
            "Pick a subbed or dubbed episode where available. If someone starts buffering, check Room Users and pause for everyone so your friend sees the twist when you do."}</p>
        </div>
      </div>
      <Link href="/#studio" className="textlink">{ar ? "جرّب استوديو الملف الشخصي" : "Try the profile studio"} <ArrowRight className="arrow" size={18}/></Link>
    </section>
    <section className={styles.section}>
      <h2>{ar ? "كيف نبدأ الليلة؟" : "Ready for tonight?"}</h2>
      <p>{ar ?
        `شاهد الأفلام والمسلسلات والأنمي وYouTube على Android أو Windows أو macOS مع دردشة صوتية ونصية وتفاعلات مباشرة. ${ROOM_CAPACITY.ar}` :
        `Watch movies, shows, anime or YouTube on Android, Windows or macOS with voice chat, messages and live reactions. ${ROOM_CAPACITY.en}`}</p>
      <Link className="textlink" href={WATCH_GUIDE.path}>{ar ? "تحقق من توافق أجهزتكما وابدأ غرفة" : "Check your devices and start a room"} <ArrowRight className="arrow" size={18}/></Link>
    </section>
    <WhatsNext/>
  </article>
}
