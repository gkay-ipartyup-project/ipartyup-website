import { createPageMetadata } from '@/lib/seo'
import { PolicyPage } from '@/components/policy'
export const metadata=createPageMetadata({title:"Return Policy | iPartyUp",description:"Get help with digital purchases, duplicate charges and incorrect orders.",path:"/return"})
export default function Page(){return <PolicyPage id="return"/>}
