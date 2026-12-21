import { createPageMetadata } from '@/lib/seo'
import { PolicyPage } from '@/components/policy'
export const metadata=createPageMetadata({title:"Refund Policy | iPartyUp",description:"How to request equivalent Prime Tokens or a partial refund and what happens over 15 to 30 days.",path:"/refund"})
export default function Page(){return <PolicyPage id="refund"/>}
