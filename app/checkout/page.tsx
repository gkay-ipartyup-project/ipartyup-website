import { Checkout } from '@/components/checkout'
import { paymentConfig } from '@/lib/safepay'
export const dynamic='force-dynamic'
export const metadata={title:'Review your order | iPartyUp',robots:{index:false,follow:false},referrer:'no-referrer' as const}
export default async function Page({searchParams}:{searchParams:Promise<{error?:string}>}){
  const {error}=await searchParams
  return <Checkout mode={paymentConfig()?.mode??'off'} error={error==='details'?'details':error==='payment'?'payment':undefined}/>
}
