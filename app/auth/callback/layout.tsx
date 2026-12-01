import type { Metadata } from "next"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Successfully Signed In | iPartyUp",
  description: "You have successfully signed in to iPartyUp. You can now close this page and return to the app.",
  robots: NOINDEX_ROBOTS,
}

// Runs synchronously before React hydration so OAuth tokens or PKCE codes
// are captured into memory and scrubbed from the browser URL bar immediately.
const URL_SCRUB_SCRIPT = `(function(){try{var h=window.location.hash||"";var s=window.location.search||"";var hasAuth=h.length>1||/[?&](code|access_token|refresh_token|error|error_description)=/i.test(s);if(hasAuth){window.__IPU_AUTH_CALLBACK__={hash:h,search:s};window.history.replaceState(null,document.title,window.location.pathname);}}catch(e){}})();`

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: URL_SCRUB_SCRIPT }} />
      {children}
    </>
  );
}
