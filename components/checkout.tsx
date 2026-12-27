"use client"
import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { AlertCircle, ArrowRight, ArrowUpRight, Mail, Printer, RefreshCw, ShieldCheck } from 'lucide-react'
import { Frame, Intro } from './frame'
import { useLanguage } from '@/lib/language-context'
import { price, patreon, policies, supportEmail, type Policy, type PaymentMode } from '@/lib/storefront'

function TestNotice(){
  const {isArabic:ar}=useLanguage()
  return <p className="notice">{ar?'بيئة اختبار Safepay. استخدم بيانات الاختبار فقط. لا يوجد خصم حقيقي ولا تفعيل للعضوية.':'Safepay sandbox mode. Use test card details only. No real charge or membership activation occurs.'}</p>
}

const ALL_POLICIES: Policy[] = ['terms', 'privacy', 'refund', 'return', 'cancellation', 'delivery']

export function Checkout({mode,error}:{mode:PaymentMode;error?:'details'|'payment'}){
  const {isArabic:ar}=useLanguage()
  const [busy,setBusy]=useState(false)
  const [accountTouched,setAccountTouched]=useState(false)
  const [accountInvalid,setAccountInvalid]=useState(false)
  const accountId=useId()
  const accountHintId=useId()
  const accountErrorId=useId()

  useEffect(()=>{
    const reset=()=>setBusy(false)
    window.addEventListener('pageshow',reset)
    return ()=>window.removeEventListener('pageshow',reset)
  },[])

  function policy(id:Policy){return <Link href={'/'+id} target="_blank" rel="noopener noreferrer">{policies[id][ar?1:0]}</Link>}

  const syncValidity=(el:HTMLInputElement,markTouched=false)=>{
    if(markTouched)setAccountTouched(true)
    const invalid=!el.validity.valid
    setAccountInvalid((markTouched||accountTouched) && invalid)
  }

  return <Frame>
    <Intro label={ar?'الدفع':'Checkout'} title={ar?'راجع طلبك':'Review your order'}/>
    <div className="wrap purchase base-pad">
      <section className="card">
        <div className="ticket"><img alt="" src="/studio/badge.webp" width="62" height="62"/><h2>Premium Supporter</h2></div>
        <p>{ar?'عضوية رقمية تفتح المكتبة الكاملة بجودة HD وتتيح استضافة عدد غير محدود من الأشخاص وزينة حصرية للملف الشخصي. للمحتوى الحصري لخطة Premium، يمكنك دعوة ضيف واحد بحساب مجاني.':'Get the full HD library, unlimited room size when you host and exclusive profile decorations. For Premium-only titles, you can bring one guest on a Free account.'}</p>
        <dl>
          <div><dt>{ar?'المنتج':'Product'}</dt><dd>{ar?'بطاقة Premium لشهر واحد':'1-Month Digital Pass'}</dd></div>
          <div><dt>{ar?'التسليم':'Delivery'}</dt><dd>{ar?'رقمي خلال ٢٤ ساعة':'Digital within 24 hours'}</dd></div>
          <div><dt>{ar?'رسوم الشحن':'Shipping'}</dt><dd>{ar?'لا يوجد (خدمة رقمية)':'None (digital service)'}</dd></div>
          <div><dt>{ar?'التجديد التلقائي':'Auto-renewal'}</dt><dd>{ar?'لا (دفعة لمرة واحدة)':'Off (one-time)'}</dd></div>
          <div><dt>{ar?'الإجمالي':'Total (USD)'}</dt><dd dir="ltr">{price}</dd></div>
        </dl>
        <p>{ar?'أفعّل عضويتك يدويًا على حسابك في iPartyUp خلال ٢٤ ساعة بعد تأكيد الدفع ومطابقة اسم المستخدم. يبدأ الشهر عند التفعيل.':'I activate Premium on your iPartyUp account within 24 hours after verifying payment and matching your username. Your 30-day period starts on activation.'}</p>
        <p>{ar?'للاسترداد: اختر قيمة مكافئة برموز Prime فور قبول العرض، أو استردادًا نقديًا جزئيًا خلال ١٥ إلى ٣٠ يومًا بعد موافقتك على المبلغ.':'For refunds: choose equivalent Prime Tokens immediately upon acceptance, or a partial monetary refund within 15 to 30 days of agreeing to the amount.'}</p>
        <div className="links-list">{ALL_POLICIES.map(id=><Link className="textlink" href={'/'+id} key={id}>{policies[id][ar?1:0]}</Link>)}</div>
      </section>
      <section className="card paid">
        <h2>{ar?'الدفع عبر Safepay':'Pay with Safepay'}</h2>
        {mode==='off'?<>
          <p role="status">{ar?'بوابة الدفع المستضافة عبر Safepay قيد التفعيل النهائي بانتظار اعتماد التاجر. فور التفعيل سيعمل الدفع المباشر بالبطاقات والمحافظ لبطاقة الشهر الواحد هنا مباشرة.':'Safepay hosted checkout is awaiting merchant onboarding activation. Once activated, one-time card and wallet checkout for the 1-month pass runs directly from this page.'}</p>
          <ol className="checkout-steps">
            <li>{ar?'أدخل اسم المستخدم الخاص بحسابك في iPartyUp ووافق على السياسات.':'Enter your iPartyUp username and confirm the policies.'}</li>
            <li>{ar?'أكمل الدفع بأمان على صفحة الدفع المستضافة لدى Safepay (US$2.99).':'Complete payment securely on Safepay’s hosted checkout page (US$2.99).'}</li>
            <li>{ar?'تعود تلقائيًا إلى صفحة تأكيد الطلب مع رقم طلبك لتفعيل العضوية خلال ٢٤ ساعة.':'Return to Order Confirmation with your reference for digital activation within 24 hours.'}</li>
          </ol>
          <p>{ar?'في الوقت الحالي يمكنك الاشتراك شهريًا عبر Patreon أو البدء بالتجربة المجانية لمدة ٧ أيام داخل التطبيق.':'In the meantime, you can subscribe monthly on Patreon or start your 7-day free trial inside the app.'}</p>
          <div className="actions">
            <a className="action green" href={patreon} target="_blank" rel="noopener noreferrer">{ar?'اشتراك شهري عبر Patreon':'Subscribe monthly on Patreon'} <ArrowUpRight size={18}/></a>
            <Link className="action bordered" href="/download">{ar?'حمّل التطبيق مجاناً':'Download free app'}</Link>
          </div>
        </>:<>
          {mode==='sandbox'&&<TestNotice/>}
          {error&&<p className="notice" role="alert">{error==='details'?(ar?'راجع اسم المستخدم والموافقة ثم حاول مرة أخرى.':'Check your username and policy agreement, then try again.'):(ar?'تعذّر فتح صفحة الدفع. تواصل معي عبر البريد الإلكتروني إذا ظهر خصم.':'Checkout could not open. Email me if you see a charge.')}</p>}
          <p>{ar?'أدخل اسم المستخدم الخاص بحسابك في iPartyUp. يتم إدخال بيانات البطاقة فقط في صفحة Safepay المستضافة والآمنة التالية.':'Enter your iPartyUp handle. Payment card details are entered only on the next screen, hosted securely by Safepay.'}</p>
          <form action="/api/checkout" method="post" className="checkout-form" onSubmit={e=>{if(busy)e.preventDefault();else setBusy(true)}}>
            <input type="hidden" name="mode" value={mode}/>
            <div className="checkout-field">
              <label htmlFor={accountId}>{ar?'اسم المستخدم في iPartyUp':'iPartyUp username'}</label>
              <span id={accountHintId} className="field-hint">{ar?'الصيغة: معرّف حسابك مثل @username (من ١ إلى ٤٠ حرفًا أو رقمًا).':'Format: your iPartyUp handle, e.g. @username (1 to 40 letters, numbers, dots, hyphens or underscores).'}</span>
              <input
                id={accountId}
                type="text"
                name="account"
                dir="auto"
                placeholder="@username"
                pattern="^@?[A-Za-z0-9_.\-]{1,40}$"
                maxLength={41}
                required
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                aria-invalid={accountInvalid?'true':'false'}
                aria-describedby={accountInvalid?`${accountHintId} ${accountErrorId}`:accountHintId}
                onBlur={e=>syncValidity(e.currentTarget,true)}
                onChange={e=>{if(accountTouched)syncValidity(e.currentTarget)}}
                onInvalid={e=>syncValidity(e.currentTarget,true)}
              />
              <div id={accountErrorId} className="field-error" role="status">
                <AlertCircle size={15} aria-hidden="true"/>
                <span>{ar?'أدخل اسم مستخدم صالحًا (١ إلى ٤٠ حرفًا أو رقمًا دون مسافات).':'Enter a valid handle (1 to 40 letters, numbers, dots, hyphens or underscores, no spaces).'}</span>
              </div>
            </div>
            <label className="consent"><input type="checkbox" name="consent" value="yes" required/>
              <span>{ar?'أوافق على ':'I agree to the '}{policy('terms')}{ar?' و':' and '}{policy('refund')}{ar?' و':' and '}{policy('delivery')}{ar?' واطلعت على ':' and have read the '}{policy('privacy')}.</span></label>
            <button disabled={busy} className="action green">{busy?(ar?'جارٍ التحويل…':'Opening Safepay checkout…'):mode==='sandbox'?(ar?'متابعة إلى اختبار Safepay':'Continue to Safepay test checkout'):(ar?'المتابعة إلى Safepay':'Continue to Safepay')}<ArrowRight className="arrow" size={18}/></button>
          </form>
          <p className="checkout-trust"><ShieldCheck size={16} aria-hidden="true"/>{ar?'يتمتّع الدفع بحماية صفحة Safepay المستضافة ولا أخزّن بيانات بطاقتك أبدًا.':'Payments are processed on Safepay’s hosted checkout. I never see or store card numbers.'}</p>
        </>}
        <div className="actions">
          <Link className="textlink" href="/pricing">{ar?'العودة للأسعار':'Back to plans'}</Link>
          <Link className="textlink" href="/support">{ar?'الدعم والتواصل':'Support & contact'}</Link>
          {supportEmail && <a className="textlink" dir="ltr" href={'mailto:'+supportEmail}><Mail size={16} aria-hidden="true"/>{supportEmail}</a>}
        </div>
      </section>
    </div>
  </Frame>
}

export type Result='paid'|'cancelled'|'pending'|'failed'|'unverified'
export function OrderStatus({mode,result,reference,account}:{mode:PaymentMode;result:Result;reference?:string;account?:string}){
  const {isArabic:ar}=useLanguage()
  const paid=result==='paid'
  const status={
    paid: mode==='sandbox'?(ar?'نجح اختبار الدفع':'Test payment confirmed'):(ar?'تم تأكيد الدفع':'Order confirmed'),
    cancelled:ar?'خرجت من صفحة الدفع':'You left checkout',
    pending:ar?'الدفع قيد المعالجة':'Payment pending',
    failed:ar?'لم يكتمل الدفع':'Payment unsuccessful',
    unverified:ar?'تعذّر التحقق من الدفع':'Payment not verified'
  }
  return <Frame>
    <Intro label={ar?'حالة الطلب':'Order confirmation'} title={status[result]}/>
    <div className="wrap base-pad order" data-paid={paid}>
      <article className="card">
        <img className="status-art" alt="" width="104" height="104" src={paid?"/studio/badge.webp":"/studio/app.webp"}/>
        {mode==='sandbox'&&<TestNotice/>}
        {reference&&<><h2>iPartyUp Premium Supporter</h2>
        <dl>
          <div><dt>{ar?'رقم الطلب':'Order reference'}</dt><dd dir="ltr">{reference}</dd></div>
          {account && <div><dt>{ar?'الحساب':'iPartyUp account'}</dt><dd dir="ltr">@{account}</dd></div>}
          <div><dt>{ar?'المنتج':'Item'}</dt><dd>{ar?'بطاقة Premium لشهر واحد (بلا تجديد تلقائي)':'1-Month Digital Pass (no auto-renewal)'}</dd></div>
          <div><dt>{ar?'التسليم':'Delivery'}</dt><dd>{ar?'تفعيل رقمي خلال ٢٤ ساعة':'Digital activation within 24 hours'}</dd></div>
          <div><dt>{ar?'وسيلة الدفع':'Payment method'}</dt><dd>Safepay</dd></div>
          <div><dt>{ar?'الإجمالي':'Amount paid'}</dt><dd dir="ltr">{price}</dd></div>
        </dl></>}
        {paid
          ? (mode==='production'
            ? <p>{ar?'شكرًا لدعمك! احتفظ برقم الطلب أعلاه. سأطابق اسم المستخدم وأفعّل Premium على حسابك خلال ٢٤ ساعة (وغالبًا أسرع بكثير).':'Thank you for your support! Save your order reference above. I will match your username and activate Premium on your account within 24 hours (usually much faster).'}</p>
            : <p>{ar?'تم التحقق من دفعة اختبار Safepay بنجاح. هذا إيصال تجريبي للتحقق من مسار الدفع الكامل.':'Your Safepay sandbox test payment was verified successfully. This test receipt confirms the complete end-to-end checkout and verification flow.'}</p>)
          : <p>{ar?'لم يتم تأكيد دفعة هنا بعد. إذا دفعت بالفعل فتحقق من الحالة مجددًا في نفس المتصفح أو راسلني مع رقم الطلب قبل تكرار الدفع.':'There is no confirmed payment on this page yet. If you submitted payment, check again in the same browser or email me before paying again.'}</p>}
        <div className="actions">
          {paid?<button type="button" className="action green" onClick={()=>window.print()}><Printer size={18}/>{ar?'طباعة التأكيد':'Print confirmation'}</button>:
            <button type="button" className="action bordered" onClick={()=>location.reload()}><RefreshCw size={17}/>{ar?'تحقق مجددًا':'Check again'}</button>}
          <Link className="textlink" href="/support">{ar?'مساعدة بخصوص الطلب':'Order support'}</Link>
          {supportEmail && <a className="textlink" dir="ltr" href={'mailto:'+supportEmail}>{supportEmail}</a>}
          <Link className="textlink" href={paid?'/download':'/pricing'}>{paid?(ar?'تحميل التطبيق':'Get the app'):(ar?'الأسعار':'View plans')}</Link>
        </div>
      </article>
    </div>
  </Frame>
}
