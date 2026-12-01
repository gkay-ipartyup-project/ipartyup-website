"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";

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

  const isError = status === "error";

  return (
    <div className="min-h-screen bg-[#080a0d] flex items-center justify-center relative overflow-x-clip select-none px-4 py-8">
      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes cardEntry {
          0% { opacity: 0; transform: translateY(20px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes spinnerRotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes tickPop {
          0% { transform: scale(0.65); opacity: 0; }
          65% { transform: scale(1.06); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes tickDraw {
          0% { stroke-dashoffset: 36; }
          100% { stroke-dashoffset: 0; }
        }
      `}</style>

      {/* Main card */}
      <div
        className="relative z-10 max-w-[440px] w-full"
        style={{ animation: "cardEntry 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}
      >
        <div
          className="rounded-[24px] px-6 py-8 sm:p-10 text-center bg-[#111419]"
          style={{
            border: isError
              ? "1px solid rgba(229, 62, 62, 0.35)"
              : "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
          }}
        >
          {/* LOADING STATE */}
          {status === "loading" && (
            <div className="space-y-6 py-4">
              <div className="flex justify-center">
                <div
                  className="w-14 h-14 rounded-full border-[3px] border-white/10 border-t-[#1ed765]"
                  style={{ animation: "spinnerRotate 0.75s linear infinite" }}
                />
              </div>
              <div className="space-y-2">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Completing Sign In...
                </h1>
                <p className="text-sm text-white/50">
                  Please wait while we connect your account to iPartyUp.
                </p>
              </div>
            </div>
          )}

          {/* SUCCESS STATE */}
          {status === "success" && (
            <div className="space-y-7">
              {/* Brand header */}
              <div
                className="flex items-center justify-center gap-2.5"
                style={{ animation: "fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both" }}
              >
                <Image
                  src="/favicon.webp"
                  alt="iPartyUp"
                  width={36}
                  height={36}
                  className="rounded-lg"
                  draggable={false}
                />
                <span
                  className="text-white text-xl font-semibold tracking-[0.04em]"
                  style={{ fontFamily: "'Brolink', sans-serif" }}
                >
                  iParty<span className="text-[#1ed765]">Up</span>
                </span>
              </div>

              {/* Crisp animated SVG checkmark (zero Lottie CJS/ESM module crash risk) */}
              <div className="flex justify-center">
                <div
                  className="w-20 h-20 rounded-full bg-[#1ed765] flex items-center justify-center"
                  style={{ animation: "tickPop 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.08s both" }}
                >
                  <svg
                    width="38"
                    height="38"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#000000"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline
                      points="20 6 9 17 4 12"
                      style={{
                        strokeDasharray: 36,
                        strokeDashoffset: 36,
                        animation: "tickDraw 0.4s ease-out 0.25s forwards",
                      }}
                    />
                  </svg>
                </div>
              </div>

              {/* Copy */}
              <div
                className="space-y-2.5"
                style={{ animation: "fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both" }}
              >
                <h1 className="text-2xl sm:text-[26px] font-extrabold text-white tracking-tight leading-snug">
                  You&apos;re all set!
                </h1>
                <p className="text-sm text-white/60 leading-relaxed max-w-[300px] mx-auto">
                  Your Google account is connected to iPartyUp. You can return to the desktop app now and close this tab.
                </p>
              </div>

              {/* Primary CTA button (#1ed765 with #000000 black text & icon, no token in href) */}
              <div
                className="space-y-3"
                style={{ animation: "fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.28s both" }}
              >
                <button
                  type="button"
                  onClick={handleOpenApp}
                  className="w-full py-3.5 sm:py-4 rounded-xl font-bold text-[15px] bg-[#1ed765] text-black border border-[#1ed765]/50 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#000000"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                  Open iPartyUp
                </button>

                <p className="text-xs text-white/40 leading-relaxed">
                  {reopenNotice
                    ? "Opening iPartyUp. If it is already signed in, you can safely close this tab."
                    : "If the app already opened in the background, you can close this browser tab."}
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-[11px] text-white/40 font-medium">
                  Secured by Google &amp; iPartyUp
                </span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
            </div>
          )}

          {/* ERROR STATE */}
          {status === "error" && (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-2.5">
                <Image
                  src="/favicon.webp"
                  alt="iPartyUp"
                  width={36}
                  height={36}
                  className="rounded-lg"
                  draggable={false}
                />
                <span
                  className="text-white text-xl font-semibold tracking-[0.04em]"
                  style={{ fontFamily: "'Brolink', sans-serif" }}
                >
                  iParty<span className="text-[#1ed765]">Up</span>
                </span>
              </div>

              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-[#e53e3e] flex items-center justify-center">
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Sign In Failed
                </h1>
                <p className="text-sm text-white/60 leading-relaxed max-w-[300px] mx-auto">
                  {errorReason || "Something went wrong during sign-in. Please close this tab and try again from the app."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.close()}
                className="w-full py-3.5 rounded-xl font-semibold text-sm bg-white/[0.07] text-white/80 border border-white/10 hover:bg-[#1ed765] hover:text-black transition-colors cursor-pointer"
              >
                Close This Tab
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
