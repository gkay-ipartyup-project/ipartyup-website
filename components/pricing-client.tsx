"use client"
import { FREE_ROOM_LIMIT, PREMIUM_GUEST } from '@/lib/room-plans'
import { useState } from 'react'
import Link from 'next/link'
import { Check, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Frame, Intro, DownloadLink } from './frame'
import { useLanguage } from '@/lib/language-context'
import { price, patreon, policies, type Policy } from '@/lib/storefront'

function Includes({items}:{items:string[]}){
  return <ul>{items.map(i=><li key={i}><Check size={17}/>{i}</li>)}</ul>
}

export function PricingClient(){
  const {isArabic:ar}=useLanguage()
  const [count,setCount]=useState(FREE_ROOM_LIMIT)
  const overFree = count > FREE_ROOM_LIMIT
  const countLabel = overFree ? (ar ? `${FREE_ROOM_LIMIT+1} فأكثر` : `${FREE_ROOM_LIMIT+1}+`) : String(count)
  const free=ar?[
    `غرف لما يصل إلى ${FREE_ROOM_LIMIT} شخصاً بمن فيهم المضيف`,
    'أفلام ومسلسلات وأنمي الفئة المجانية مع YouTube والبث المباشر وGoogle Drive',
    'دردشة صوتية ونصية وتفاعلات وتحكم المضيف والمضيف المشارك',
    'طلب محتوى كل ٧٢ ساعة',
    'تجربة مجانية لـ Premium لمدة ٧ أيام للحسابات الجديدة بلا بطاقة دفع'
  ]:[
    `Rooms for up to ${FREE_ROOM_LIMIT} people, including the host`,
    'Free-tier movies, shows & anime plus YouTube, YouTube Live and Google Drive',
    'Voice chat, room chat, reactions and Host / Co-Host controls',
    'A content request every 72 hours',
    '7-day free Premium trial on new accounts (no card needed)'
  ]
  const premium=ar?[
    'استضف أي عدد تريده من الأشخاص في الغرفة الواحدة',
    'المكتبة الكاملة بجودة HD (أفلام ومسلسلات وأنمي مع ترجمة ودبلجة)',
    PREMIUM_GUEST.ar,
    'دردشة عائمة بملء الشاشة ومزامنة متابعة المشاهدة وإشعارات الإصدارات',
    'شارة الداعم الذهبية وزينة حصرية للملف الشخصي',
    'دعم ذو أولوية وطلب محتوى كل ٢٤ ساعة'
  ]:[
    'Unlimited room size when you host',
    'Full HD library unlocked (movies, series & anime with Sub and Dub)',
    PREMIUM_GUEST.en,
    'Floating full-screen chat, synced Continue Watching & release alerts',
    'Golden Supporter badge and exclusive profile decor perks',
    'Priority support and a content request every 24 hours'
  ]
  const policyIds: Policy[] = ['delivery', 'refund', 'return', 'cancellation', 'terms', 'privacy']
  return <Frame>
    <Intro label={ar?'الأسعار':'Pricing'} title={ar?<>كم شخصاً <em>سيشاهد؟</em></>:<>Who’s <em>watching?</em></>} copy={ar?'يبدأ كل حساب جديد بسبعة أيام مجانية من Premium بلا حاجة لبطاقة دفع. بعدها تعود تلقائيًا إلى الخطة المجانية إن لم ترقّ حسابك.':'Every new account starts with a 7-day free Premium trial, no card required. Stay on Free forever when your trial ends, or upgrade to a Premium Supporter pass.'}/>
    <div className="wrap base-pad">
      <section className="headcount">
        <label htmlFor="viewers">{ar?"المشاهدون مع المضيف":"Viewers including you"} <output htmlFor="viewers"><bdi>{countLabel}</bdi></output></label>
        <input id="viewers" type="range" min="1" max={FREE_ROOM_LIMIT+1} value={count} aria-valuetext={countLabel} onChange={e=>setCount(+e.target.value)}/>
        <p aria-live="polite">{!overFree?(ar?"الغرفة المجانية تناسبكم.":"Your group fits in Free."):(ar?"استضف بلا حدود مع Premium.":"Host without a limit on Premium.")}</p>
      </section>
      <div className="plans" data-tier={!overFree?"free":"plus"}>
        <article className="card"><h2>{ar?'مجاني':'Free'}</h2>
          <p className="cost"><bdi className="amount">US$0</bdi>{ar?'دائمًا':'forever'}</p>
          <Includes items={free}/><DownloadLink/>
        </article>
        <article className="card paid"><h2>Premium Supporter</h2>
          <p className="cost"><bdi className="amount">{price}</bdi>{ar?'لشهر واحد (٣٠ يومًا)':'per month (30 days)'}</p>
          <Includes items={premium}/>
          <Link className="action green" href="/checkout">{ar?'الدفع عبر Safepay (بطاقة شهر واحد)':'Pay with Safepay (1-Month Pass)'} <ArrowRight className="arrow" size={18}/></Link>
          <a className="action bordered" href={patreon} target="_blank" rel="noopener noreferrer">{ar?'اشتراك شهري عبر Patreon':'Subscribe monthly on Patreon'} <ArrowUpRight size={18}/></a>
        </article>
      </div>
      <div className="fine-print">
        <h2>{ar?"كيف تعمل العضوية والفوترة؟":"How membership and billing work"}</h2>
        <p>{ar?'تبلغ قيمة بطاقة Premium Supporter لشهر واحد 2.99 دولار أمريكي (US$2.99) عبر Safepay بدون تجديد تلقائي أو رسوم شحن أو رسوم مخفية. يتجدد اشتراك Patreon شهريًا حتى تلغيه من حسابك على Patreon.':'A 1-month Premium Supporter digital pass costs US$2.99 via Safepay with no automatic renewal, no shipping fee and no hidden charges. A Patreon membership renews monthly until you cancel it on Patreon.'}</p>
        <p>{ar?'العضوية رقمية بالكامل وتُفعّل على حسابك في iPartyUp خلال ٢٤ ساعة بعد تأكيد الدفع (وغالبًا أسرع بكثير). لطلبات الاسترداد يمكنك اختيار قيمة مكافئة من رموز Prime فورًا أو استردادًا نقديًا جزئيًا خلال ١٥ إلى ٣٠ يومًا.':'Membership is delivered digitally to your iPartyUp account within 24 hours of payment verification (usually much faster). If you need a refund, you can choose equivalent Prime Tokens immediately or a partial monetary refund within 15 to 30 days.'}</p>
        <div className="actions">
          {policyIds.map(id=><Link className="textlink" key={id} href={'/'+id}>{policies[id][ar?1:0]}</Link>)}
          <Link className="textlink" href="/support">{ar?'الدعم والتواصل':'Support & contact'}</Link>
        </div>
      </div>
    </div>
  </Frame>
}
