import { createPageMetadata } from '@/lib/seo'
import { PolicyPage } from '@/components/policy'
export const metadata=createPageMetadata({title:"Cancellation Policy | iPartyUp",description:"Stop renewals and manage your Premium Supporter membership.",path:"/cancellation"})
export default function Page(){return <PolicyPage id="cancellation"/>}
