"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { COMPARISON, WATCH_GUIDE } from "@/lib/seo"
import styles from "./guides.module.css"

export function Comparison() {
  const { isArabic: ar } = useLanguage()
  const headers = ar ? ["التطبيق", "أين يعمل؟", "ماذا نشاهد؟", "كيف ننضم؟"] :
    ["App", "Where it works", "What to watch", "How to join"]
  const apps = [
    {
      name: "iPartyUp", href: "/pricing",
      device: "Android, Windows, macOS",
      sources: ar ? "أفلام ومسلسلات وأنمي من المكتبة، وYouTube وGoogle Drive." :
        "Movies, TV and anime in the app, plus YouTube and Google Drive.",
      invite: ar ? "أدخل رمز الغرفة. تتسع الغرفة المجانية لثلاثة أشخاص بمن فيهم المضيف." :
        "Enter a room code. Free rooms fit three people including the host.",
    },
    {
      name: "Rave", href: "https://rave.io/faq",
      device: "iOS, Android, Windows, macOS, Linux",
      sources: ar ? "من بين الخيارات Netflix وDisney+ وCrunchyroll وYouTube." :
        "Options include Netflix, Disney+, Crunchyroll and YouTube.",
      invite: ar ? "افتح رابط الغرفة أو اقبل الدعوة داخل التطبيق." :
        "Open a room link or accept an in-app invite.",
    },
    {
      name: "Teleparty", href: "https://www.teleparty.com/support",
      device: ar ? "إضافة للمتصفح أو تطبيق للهواتف المدعومة" :
        "Browser extension or supported mobile app",
      sources: ar ? "خدمات مثل Netflix. تحقق من توفر العنوان لكل شخص في بلده." :
        "Services such as Netflix. Check the title is available in each country.",
      invite: ar ? "افتح رابط الدعوة باستخدام الإضافة أو التطبيق. يحتاج كل مشاهد إلى صلاحية الوصول للخدمة." :
        "Follow a party link with the extension or app. Each viewer needs service access.",
    },
    {
      name: "Watch2Gether", href: "https://w2g.tv/en/",
      device: ar ? "متصفح الويب" : "Web browser",
      sources: ar ? "فيديوهات YouTube وقوائم التشغيل المشتركة." :
        "YouTube videos and shared playlists.",
      invite: ar ? "أنشئ غرفة وشارك رابطها، ويمكنك البدء دون حساب." :
        "Create a room and share the link. You can start without an account.",
    },
  ]

  return <article className={`wrap ${styles.guide}`}>
    <nav className={styles.crumbs} aria-label={ar ? "مسار الصفحة" : "Breadcrumb"}>
      <Link href="/">iPartyUp</Link><span aria-hidden="true">/</span>
      <span aria-current="page">{ar ? "مقارنة تطبيقات المشاهدة" : COMPARISON.label}</span>
    </nav>
    <header className={styles.intro}>
      <div>
        <h1>{ar ? <>هل يناسبك <em>iPartyUp</em> كبديل عن Rave؟</> :
          <>Is <em>iPartyUp</em> a good Rave alternative?</>}</h1>
        <p className="lede">{ar ?
          "نعم، إذا أردت غرفة خاصة لشخصين أو ثلاثة مع صوت ودردشة على Android أو Windows أو Mac. يمكنك مشاهدة فيلم أو أنمي أو فيديو YouTube معاً مجاناً." :
          "Yes, if you want a private watch party for two or three people on Android, Windows or Mac. You can watch movies, anime or YouTube in sync with voice and text chat for free."}</p>
        <Link className="textlink" href={WATCH_GUIDE.path}>{ar ? "تحقق من توافق أجهزتكما" : "See if your devices work together"} <ArrowRight className="arrow" size={18}/></Link>
      </div>
      <img src="/laptop-and-mobile.webp" width="1200" height="689" alt={ar ? "تطبيق iPartyUp على الكمبيوتر والهاتف" : "iPartyUp on a laptop and Android phone"} />
    </header>
    <section className={styles.section}>
      <h2 id="comparison">{ar ? "قارن قبل اختيار الفيلم" : "Which app fits your movie night?"}</h2>
      <p>{ar ?
        "قارنّا طرق المشاهدة الشائعة. اضغط على اسم أي تطبيق للاطلاع على التفاصيل من موقعه الرسمي." :
        "We compared common ways to watch together. Each app name links to its own plans or instructions."}</p>
      <table className={styles.table} aria-labelledby="comparison" role="table">
        <thead role="rowgroup"><tr role="row">{headers.map(name => <th key={name} role="columnheader" scope="col">{name}</th>)}</tr></thead>
        <tbody role="rowgroup">
          {apps.map(app => <tr key={app.name} role="row">
            <th scope="row" role="rowheader">
              {app.href.startsWith("/") ? <Link href={app.href}>{app.name}</Link> :
                <a href={app.href}><bdi>{app.name}</bdi> <ArrowUpRight size={15} aria-hidden="true"/></a>}
            </th>
            {[app.device, app.sources, app.invite].map((cell, i) =>
              <td key={headers[i+1]} role="cell">
                <span aria-hidden="true">{headers[i+1]}</span><bdi>{cell}</bdi>
              </td>)}
          </tr>)}
        </tbody>
      </table>
      <p className={styles.note}>{ar ?
        "أعدّ iPartyUp هذه المقارنة في 26 ديسمبر 2026. قد تتغير الخدمات حسب البلد والاشتراك." :
        "Compared by iPartyUp on December 26, 2026. Availability can vary by country and plan."}</p>
    </section>
    <section className={styles.section}>
      <h2>{ar ? "ماذا ستشاهدون الليلة؟" : "What’s on tonight?"}</h2>
      <div className={styles.scenarios}>
        <div>
          <h3>{ar ? "سهرة فيلم عن بُعد" : "A long-distance movie date"}</h3>
          <p>{ar ?
            "من هاتف Android وكمبيوتر Mac، ادخلا غرفة خاصة في iPartyUp. إن توقف الفيديو عند أحدكما، تعرض قائمة مستخدمي الغرفة حالة التحميل حتى يعرف المضيف متى يستأنف العرض. إذا كان أحدكما يستخدم iPhone فقط، يدعم Rave نظام iOS." :
            "On Android and Mac, share a private iPartyUp room code. If the video freezes for your partner, check Room Users to see when they’ve finished buffering. If one of you only has an iPhone, Rave supports iOS."}</p>
        </div>
        <div>
          <h3>{ar ? "حلقة أنمي مع الأصدقاء" : "An anime night with friends"}</h3>
          <p>{ar ?
            "تحقق من توفر الحلقة مترجمة أو مدبلجة في مكتبة iPartyUp. إذا كنتم تريدون المشاهدة عبر اشتراك Crunchyroll، فتحققوا من Rave أولاً." :
            "Check whether your episode has the subtitles or dub you want in iPartyUp’s library. If everyone wants to use their Crunchyroll subscription, check Rave first."}</p>
        </div>
        <div>
          <h3>{ar ? "فيلم على Netflix" : "A film on Netflix"}</h3>
          <p>{ar ?
            "للمشاهدة عبر اشتراك Netflix، جرّب Teleparty أو Rave وتأكد من أن كل شخص يستطيع تشغيل الفيلم من حسابه قبل البدء." :
            "To watch with your Netflix subscription, look at Teleparty or Rave and make sure everyone can play the film on their own account first."}</p>
        </div>
        <div>
          <h3>{ar ? "YouTube دون تنزيل تطبيق" : "YouTube without a download"}</h3>
          <p>{ar ?
            "تتيح لك غرفة Watch2Gether مشاهدة YouTube من المتصفح. للمحادثة الصوتية في iPartyUp، ثبّت التطبيق على كل جهاز ثم اختر YouTube عند إنشاء الغرفة." :
            "Watch2Gether lets you open a YouTube room in a browser. For voice chat in iPartyUp, install the app on each device and choose YouTube when creating the room."}</p>
        </div>
      </div>
      <Link href="/pricing" className="textlink">{ar ? "قارن بين الغرف المجانية وPremium" : "Compare free and Premium rooms"} <ArrowRight className="arrow" size={18}/></Link>
    </section>
  </article>
}
