"use client"
import { useLanguage } from "@/lib/language-context"
import { ArrowUpRight, MessageCircle, Mail, Send, Receipt, ShieldCheck, HelpCircle, UserRound } from 'lucide-react'
import { Frame, Intro } from "./frame"
import { TELEGRAM_COMMUNITY_URL, TELEGRAM_LIBRARY_URL } from '@/lib/constants'
import { policies, securityEmail, supportEmail, type Policy } from "@/lib/storefront"
import { useState } from "react"
import Link from 'next/link'

export function Support(){
  const {isArabic:ar}=useLanguage()
  const [topic,choose]=useState(0)
  const topics=ar?["الكل","التطبيق","الطلبات","المجتمع","الحساب"]:["All topics","App help","Payments","Community","Account"]
  const quickPolicies: Policy[] = ['delivery', 'refund', 'return', 'cancellation', 'terms', 'privacy']
  return <Frame>
    <Intro art={<img src="/cinema/chat.webp" width="282" height="260" alt=""/>} label={ar?"الدعم والتواصل":"Support & contact"} title={ar?"كيف أساعدك؟":"How can I help?"} copy={ar?"أنا Gkay، المطوّر المستقل ومشغّل تطبيق iPartyUp. أردّ على الرسائل بنفسي عادةً خلال ٢٤ ساعة.":"I’m Gkay, the solo indie developer behind iPartyUp. I handle every message personally and usually reply within 24 hours."}/>
    <section className="wrap support-lines base-pad">
      <div className="switch">{topics.map((name,i)=><button type="button" key={i} aria-pressed={topic===i} onClick={()=>choose(i)}>{name}</button>)}</div>

      <article hidden={topic!==0&&topic!==1}><MessageCircle/><h2>{ar?"الدعم العام والتطبيق":"General & app support"}</h2><div>
        <p>{ar?"راسلني مباشرة عبر البريد الإلكتروني أو افتح «البلاغات والملاحظات» من قائمة تطبيق iPartyUp. أذكر اسم المستخدم ونوع جهازك وإصدار التطبيق وما حدث.":"Email me directly or open Reports & Feedback from the menu inside iPartyUp. Include your username, device, app version and what happened."}</p>
        <p className="support-meta">{ar?"وقت الاستجابة المعتاد: خلال ٢٤ ساعة (يوميًا).":"Typical response time: within 24 hours (daily)."}</p>
        <div className="support-actions">
          <a className="textlink" dir="ltr" href={"mailto:"+supportEmail}><Mail size={18} aria-hidden="true"/><bdi>{supportEmail}</bdi></a>
        </div>
      </div></article>

      <article hidden={topic!==0&&topic!==2}><Receipt/><h2>{ar?"الطلبات والفوترة والاسترداد":"Orders, billing & refunds"}</h2><div>
        <p>{ar?"للاستفسار عن تفعيل Premium أو الفواتير أو طلبات الاسترداد، راسلني عبر البريد الإلكتروني أو «البلاغات والملاحظات» مع رقم الطلب وتاريخ الدفع والمبلغ وطريقة الدفع واسم المستخدم. لا ترسل أرقام البطاقات أو كلمات المرور أو رموز التحقق أبدًا.":"For Premium activation, payment receipts or refund requests, email me or use Reports & Feedback in the app with your order reference, payment date, amount, provider and username. Never send card numbers, passwords or verification codes."}</p>
        <div className="support-actions">
          <a className="textlink" dir="ltr" href={"mailto:"+supportEmail}><Mail size={18} aria-hidden="true"/><bdi>{supportEmail}</bdi></a>
          <Link href="/refund" className="textlink">{ar?"سياسة الاسترداد":"Refund Policy"} <ArrowUpRight size={17}/></Link>
          <Link href="/delivery" className="textlink">{ar?"سياسة التسليم":"Delivery Policy"} <ArrowUpRight size={17}/></Link>
        </div>
      </div></article>

      <article hidden={topic!==0&&topic!==3}><Send/><h2>{ar?"مجتمع تيليجرام":"Telegram community"}</h2><div>
        <p>{ar?"تابع إعلانات التحديثات واطرح الأسئلة العامة في مجتمع iPartyUp على تيليجرام، أو تصفح الجديد في قناة المكتبة. أبقِ الإيصالات وبيانات الحساب الخاصة خارج الدردشة العامة.":"Follow release news and ask general questions in the iPartyUp Telegram community, or browse drops in the library channel. Keep receipts and private account details out of public chat."}</p>
        <div className="support-actions">
          <a href={TELEGRAM_COMMUNITY_URL} target="_blank" rel="noopener noreferrer" className="textlink">@iPartyUpCommunity <ArrowUpRight size={18}/></a>
          <a href={TELEGRAM_LIBRARY_URL} target="_blank" rel="noopener noreferrer" className="textlink">@iPartyUpLibrary <ArrowUpRight size={18}/></a>
        </div>
      </div></article>

      <article hidden={topic!==0&&topic!==4}><ShieldCheck/><h2>{ar?"أمان الحساب":"Account security"}</h2><div>
        <p>{ar?"إذا لاحظت تسجيل دخول غير مصرح به أو فقدت الوصول إلى حسابك أو احتجت إلى مساعدة أمنية عاجلة، راسلني مباشرة على بريد الأمان المخصص.":"For suspected unauthorized access, an account lockout or urgent security reports, email my dedicated security address."}</p>
        <div className="support-actions">
          <a className="textlink" dir="ltr" href={"mailto:"+securityEmail}><Mail size={18} aria-hidden="true"/><bdi>{securityEmail}</bdi></a>
        </div>
      </div></article>

      <article hidden={topic!==0}><UserRound/><h2>{ar?"عن المطوّر":"Operator details"}</h2><div>
        <p>{ar?"تطبيق وموقع iPartyUp مبنيّان ومُداران بشكل مستقل بالكامل بواسطة Gkay (مطوّر برمجيات فردي). جميع تفعيلات الحسابات والردود وطلبات الفوترة تتم مراجعتها ومتابعتها بنفسي.":"iPartyUp is built, operated and supported independently by Gkay (solo software developer). Every support message, bug report and billing request is reviewed and answered personally by me."}</p>
      </div></article>

      <article><HelpCircle/><h2>{ar?"روابط وسياسات سريعة":"Quick links & policies"}</h2><div className="links-list">
        <Link className="textlink" href="/#faq">{ar?"الأسئلة الشائعة":"FAQs"} <ArrowUpRight size={16}/></Link>
        <Link className="textlink" href="/pricing">{ar?"الأسعار والخطط":"Pricing & plans"} <ArrowUpRight size={16}/></Link>
        {quickPolicies.map(id=><Link className="textlink" key={id} href={'/'+id}>{policies[id][ar?1:0]} <ArrowUpRight size={16}/></Link>)}
      </div></article>
    </section>
  </Frame>
}
