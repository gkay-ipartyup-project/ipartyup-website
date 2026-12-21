"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useLanguage } from "@/lib/language-context"
import { Logo } from "@/components/logo"
import { CircleCheck, CircleAlert, LoaderCircle } from "lucide-react"

declare global {
  interface Window {
    __IPU_AUTH_CALLBACK__?: {
      hash: string;
      search: string;
    };
  }
}

/**
 * Triggers the custom `ipartyup://` protocol via a temporary hidden iframe so
 * Chromium / Comet / Brave / Safari wake the desktop app WITHOUT aborting or
 * replacing the top-level callback tab.
 */
function launchDeepLinkInBackground(url: string) {
  if (!url || !url.startsWith("ipartyup://")) return;
  try {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
    iframe.setAttribute("aria-hidden", "true");
    iframe.src = url;
    document.body.appendChild(iframe);
    window.setTimeout(() => {
      try {
        iframe.remove();
      } catch {
        // ignore
      }
    }, 600);
  } catch {
    // ignore - manual button click remains available
  }
}

export default function AuthCallbackPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorReason, setErrorReason] = useState<string>("");
  const [reopenNotice, setReopenNotice] = useState<boolean>(false);
  // Keep sensitive deep-link payload in memory only (never rendered in href or URL bar)
  const deepLinkRef = useRef<string>("ipartyup://");

  useEffect(() => {
    const captured = window.__IPU_AUTH_CALLBACK__;
    if (captured) {
      delete window.__IPU_AUTH_CALLBACK__;
    }

    const rawHash = captured?.hash ?? window.location.hash ?? "";
    const rawSearch = captured?.search ?? window.location.search ?? "";

    if (window.location.hash || window.location.search) {
      try {
        window.history.replaceState(null, document.title, window.location.pathname);
      } catch {
        // ignore
      }
    }

    const hashParams =
      rawHash && rawHash.length > 1 ? new URLSearchParams(rawHash.substring(1)) : null;
    const searchParams =
      rawSearch && rawSearch.length > 1 ? new URLSearchParams(rawSearch.substring(1)) : null;

    const oauthError =
      hashParams?.get("error_description") ||
      hashParams?.get("error") ||
      searchParams?.get("error_description") ||
      searchParams?.get("error");

    const pkceCode = searchParams?.get("code") || hashParams?.get("code");
    const legacyAccessToken = hashParams?.get("access_token") || searchParams?.get("access_token");

    if (pkceCode) {
      // Preferred OAuth 2.0 PKCE flow: only a single-use opaque code is passed
      // to the desktop app; no Supabase JWT ever appears in the browser.
      const fullDeepLink = `ipartyup://auth/callback?code=${encodeURIComponent(pkceCode)}`;
      deepLinkRef.current = fullDeepLink;
      setStatus("success");

      const timer = window.setTimeout(() => {
        launchDeepLinkInBackground(fullDeepLink);
      }, 180);
      return () => window.clearTimeout(timer);
    }

    if (legacyAccessToken) {
      // Backwards-compatible support for already-installed desktop builds prior to PKCE.
      // The URL bar was already scrubbed to /auth/callback before paint.
      const cleanQuery = rawHash.length > 1 ? rawHash.substring(1) : rawSearch.substring(1);
      const fullDeepLink = `ipartyup://auth/callback?${cleanQuery}`;
      deepLinkRef.current = fullDeepLink;
      setStatus("success");

      const timer = window.setTimeout(() => {
        launchDeepLinkInBackground(fullDeepLink);
      }, 180);
      return () => window.clearTimeout(timer);
    }

    if (oauthError) {
      setErrorReason(oauthError);
      setStatus("error");
      return;
    }

    setErrorReason("No sign-in session was returned. Please start sign-in from the iPartyUp app.");
    setStatus("error");
  }, []);

  const handleOpenApp = useCallback(() => {
    launchDeepLinkInBackground(deepLinkRef.current);
    setReopenNotice(true);
  }, []);

  const {isArabic:ar,dir}=useLanguage()
  return <main className="site account-flow" dir={dir}><article className="card" role="status">
    <Logo/>
    {status==='loading'?<><LoaderCircle size={46}/><h1>{ar?'جارٍ تسجيل الدخول':'Signing in…'}</h1></>:status==='success'?<>
      <CircleCheck size={48}/><h1>{ar?'العودة إلى التطبيق':'Return to iPartyUp'}</h1>
      <p>{ar?'أكمل تسجيل الدخول في التطبيق. يمكنك إغلاق هذه الصفحة بعد عودتك.':'Finish signing in on your desktop. Once the app opens, you can close this tab.'}</p>
      <button className="action green" onClick={handleOpenApp}>{ar?'فتح التطبيق':'Open iPartyUp'}</button>
      {reopenNotice&&<p>{ar?'تحقق من نافذة التطبيق.':'Check the iPartyUp window on your desktop.'}</p>}
    </>:<>
      <CircleAlert className="problem" size={48}/><h1>{ar?'تعذّر تسجيل الدخول':'Sign-in failed'}</h1>
      <p>{ar?'أعد تسجيل الدخول من تطبيق iPartyUp.':errorReason||'Start sign-in again from the app.'}</p>
      <button className="action bordered" onClick={()=>window.close()}>{ar?'إغلاق الصفحة':'Close this tab'}</button>
    </>}
  </article></main>
}
