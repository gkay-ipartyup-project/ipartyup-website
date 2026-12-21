"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/language-context"
import { Logo } from "@/components/logo"
import { CircleCheck, CircleAlert, LoaderCircle } from "lucide-react"

type Status = "loading" | "linked" | "granted" | "denied" | "error";

export default function PatreonCallbackPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("status");
    const granted = params.get("granted");
    const message = params.get("message");

    if (s === "linked") {
      setStatus(granted === "true" ? "granted" : "linked");
    } else if (s === "denied") {
      setStatus("denied");
    } else if (s === "error") {
      setStatus("error");
      setErrorMsg(message || "Something went wrong. Please try again from the app.");
    } else {
      setStatus("error");
      setErrorMsg("Invalid callback. Please try again from the app.");
    }
  }, []);

  const {isArabic:ar,dir}=useLanguage()
  const negative=status==='denied'||status==='error'
  const titles={
    loading:ar?'جارٍ الربط':'Checking your account…',
    denied:ar?'أُلغيت العملية':'Link cancelled',
    error:ar?'تعذّر الربط':'Couldn’t link Patreon',
    granted:ar?'العودة إلى Premium':'Return to Premium',
    linked:ar?'العودة إلى التطبيق':'Return to iPartyUp'
  }
  return <main className="site account-flow" dir={dir}><article className="card" role="status">
    <Logo/>
    {status==='loading'?<LoaderCircle size={46}/>:negative?<CircleAlert size={48} className="problem"/>:<CircleCheck size={48}/>}
    <h1>{titles[status]}</h1>
    {status!=='loading'&&<>
      <p>{negative?(ar?'يمكنك إعادة محاولة ربط Patreon من التطبيق.':'Try linking Patreon again from the app.'):(ar?'افتح التطبيق للتحقق من حالة حساب Patreon وعضوية Premium.':'Open the app to check your Patreon connection and Premium status.')}</p>
      <button className="action green" onClick={()=>window.close()}>{ar?'إغلاق الصفحة':'Close this tab'}</button>
    </>}
  </article></main>
}
