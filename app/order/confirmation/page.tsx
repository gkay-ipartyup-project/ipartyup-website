import { cookies } from 'next/headers'
import { OrderStatus, type Result } from '@/components/checkout'
import { orderCookieName, paymentConfig, readOrder, verifyPayment } from '@/lib/safepay'
export const dynamic='force-dynamic'
export const metadata={title:'Order status | iPartyUp',robots:{index:false,follow:false},referrer:'no-referrer' as const}
export default async function Page({searchParams}:{searchParams:Promise<{tracker?:string;cancel?:string}>}){
  const config=paymentConfig()
  const order=config && readOrder((await cookies()).get(orderCookieName(config))?.value,config)
  const {tracker,cancel}=await searchParams
  if(!config || !order || (tracker!==undefined && tracker!==order.tracker)){
    return <OrderStatus result="unverified" mode={config?.mode??'off'}/>
  }
  let result:Result='unverified'
  try{
    result=await verifyPayment(config,order)
    if(result==='pending'&&cancel==='1')result='cancelled'
  }catch{ /* Keep unverified until the provider is reachable. */ }
  return <OrderStatus mode={config.mode} result={result} reference={order.reference} account={order.account}/>
}
