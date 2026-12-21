import { createPageMetadata } from '@/lib/seo'
import { PolicyPage } from '@/components/policy'
export const metadata=createPageMetadata({title:"Delivery Policy | iPartyUp",description:"How your digital Premium membership is activated and how to get help with a missing order.",path:"/delivery"})
export default function Page(){return <PolicyPage id="delivery"/>}
