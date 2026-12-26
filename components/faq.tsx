"use client"
import { Plus } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/lib/language-context"

export function Faq() {
  const {isArabic:ar} = useLanguage()
  const items=ar?[
    ["هل يمكنني المشاهدة مجاناً؟","نعم. تتسع الغرفة المجانية لثلاثة مشاهدين للأبد. يحصل كل حساب جديد على سبعة أيام مجانية من Premium دون الحاجة لبطاقة دفع، وتنتهي التجربة تلقائياً دون أي خصم."],
    ["كم تبلغ تكلفة Premium Supporter وكيف أدفع؟","تبلغ قيمة بطاقة Premium Supporter لشهر واحد (٣٠ يومًا) 2.99 دولار أمريكي (US$2.99) عبر Safepay بلا تجديد تلقائي، أو اشتراكًا شهريًا عبر Patreon. التفعيل رقمي على حسابك خلال ٢٤ ساعة مع سياسات واضحة للاسترداد والإلغاء والتسليم."],
    ["هل نحتاج إلى الجهاز نفسه؟","لا. يمكن لأصدقائك الانضمام من Windows أو macOS أو Android بحساباتهم نفسها. تطبيق iOS قيد التطوير."],
    ["ماذا يمكنني تشغيله؟","اختر من مكتبة التطبيق (أفلام ومسلسلات وأنمي مع ترجمة ودبلجة) أو شاهد YouTube والبث المباشر وروابط Google Drive المصرح لك بها. قد يحتاج كل مشاهد إلى إذن منفصل من المصدر."],
    ["ماذا لو استمر التحميل عند أحد الأصدقاء؟","افتح قائمة مستخدمي الغرفة للتحقق من حالة كل مشاهد. يستطيع المضيف أو المضيف المشارك إيقاف التشغيل مؤقتاً حتى يجهز الجميع."],
    ["ما هي رموز Prime؟","مكافآت داخل التطبيق لفتح زينة الملف الشخصي (إطارات ولافتات ولوحات أسماء) من متجر رموز Prime. يمكنك جمعها مع الوقت بما في ذلك عبر الإعلانات الاختيارية."],
  ]:[
    ["Can I start a watch party for free?","Yes. Free rooms fit up to three viewers forever. Every new account also gets a 7-day free Premium trial with no card required, ending automatically with no charge."],
    ["How much is Premium Supporter and how does billing work?","A 1-month (30-day) Premium Supporter pass is US$2.99 via Safepay with no automatic renewal, or US$2.99/month recurring on Patreon. Access is delivered digitally to your account within 24 hours, backed by clear Delivery, Cancellation, Return and Refund policies."],
    ["Do my friends need the same device?","No. Friends can join the same watch party from Windows, macOS or Android. The iOS app is currently in development."],
    ["What can I watch?","Choose from the in-app library (movies, TV series and anime with Sub & Dub), YouTube, YouTube Live streams or Google Drive links you have permission to use. Each viewer may need their own access to external sources."],
    ["What if one of my friends is buffering?","Open Room Users to see live Playing, Paused or Buffering status for every viewer. The Host or Co-Host can pause until everyone is ready."],
    ["What are Prime Tokens?","They are in-app rewards you spend on profile decorations (frames, banners and nameplates) in the Prime Token Store. You earn them over time, including through optional rewarded ads."],
  ]
  return <section className="wrap block-space questions" id="faq">
    <div><p className="eyebrow">{ar?"مساعدة":"FAQ"}</p><h2>{ar?"أسئلة شائعة":"Good to know."}</h2><Link className="textlink" href="/support">{ar?"تواصل مع الدعم":"Get support"} ↗</Link></div>
    <div>{items.map(([title,text])=><details key={title}><summary>{title}<Plus size={21}/></summary><p>{text}</p></details>)}
      <details>
        <summary>{ar?"هل أستطيع استخدام iPartyUp بديلاً عن Rave؟":"Can I use iPartyUp as a Rave alternative?"}<Plus size={21}/></summary>
        <p>{ar?"نعم، إذا كنتم تستخدمون Android أو Windows أو macOS. يمكن لثلاثة أشخاص المشاهدة معاً مجاناً في غرفة خاصة مع دردشة صوتية. اختاروا التطبيق حسب أجهزتكم ومصدر الفيديو.":"Yes, if everyone is on Android, Windows or macOS. Up to three people can watch together in a private room with voice chat for free. Check which app supports your devices and video source first."}
          {" "}<Link href="/rave-alternative" className="textlink">{ar?"قارن iPartyUp وRave والتطبيقات الأخرى":"Compare iPartyUp, Rave and other watch party apps"}</Link>
        </p>
      </details>
    </div>
  </section>
}
