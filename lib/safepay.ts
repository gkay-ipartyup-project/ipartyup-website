import 'server-only'
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { premiumCents } from './storefront'

// Server-side configuration only. Changing the environment invalidates old order cookies.
export function paymentConfig(){
  const mode=process.env.SAFEPAY_ENVIRONMENT?.trim()
  const key=process.env.SAFEPAY_MERCHANT_API_KEY?.trim()
  const secret=process.env.SAFEPAY_MERCHANT_SECRET?.trim()
  const origin=process.env.SAFEPAY_SITE_ORIGIN?.trim()
  const signingKey=process.env.SAFEPAY_ORDER_SECRET?.trim()
  if((mode!=='production' && mode!=='sandbox') || !key || !secret || !origin || !signingKey || signingKey.length<32)return null
  if(mode==='production' && process.env.SAFEPAY_MANUAL_FULFILLMENT!=='enabled')return null
  let isHttps=true
  try{
    const url=new URL(origin)
    if(url.origin!==origin)return null
    const isLocalSandbox=mode==='sandbox' && url.protocol==='http:' && (url.hostname==='localhost' || url.hostname==='127.0.0.1')
    if(url.protocol!=='https:' && !isLocalSandbox)return null
    isHttps=url.protocol==='https:'
  }catch{return null}
  const currency=(process.env.SAFEPAY_CURRENCY?.trim().toUpperCase() || 'USD')
  const rawMinor=Number(process.env.SAFEPAY_AMOUNT_MINOR)
  const amountMinor=Number.isInteger(rawMinor) && rawMinor>0 ? rawMinor : premiumCents
  const apiHost=mode==='sandbox'?'https://sandbox.api.getsafepay.com':'https://api.getsafepay.com'
  // Safepay's hosted /embedded/ page lives on sandbox.api.getsafepay.com in sandbox
  // and getsafepay.com in production (api.getsafepay.com/embedded/ returns 404).
  const checkoutHost=mode==='sandbox'?'https://sandbox.api.getsafepay.com':'https://getsafepay.com'
  return {mode,apiHost,checkoutHost,key,secret,signingKey,origin,isHttps,currency,amountMinor} as const
}
type Config=NonNullable<ReturnType<typeof paymentConfig>>
export function orderCookieName(config:Config){
  return config.isHttps?'__Host-ipu-order':'ipu-order'
}
export const lifetime=60*60*24
export type Order={tracker:string;reference:string;account:string;expires:number;mode:Config['mode']}
function signature(payload:string,config:Config){
  return createHmac('sha256',config.signingKey).update(payload).digest()
}
function encode(order:Order,config:Config){
  const value=Buffer.from(JSON.stringify(order)).toString('base64url')
  return value+'.'+signature(value,config).toString('base64url')
}
const trackerFormat=/^track_[A-Za-z0-9_-]{8,120}$/
export function readOrder(cookie:string|undefined,config:Config){
  if(!cookie || cookie.length>1024)return null
  try{
    const [value,mac,extra]=cookie.split('.')
    if(!value||!mac||extra!==undefined)return null
    const expected=signature(value,config),actual=Buffer.from(mac,'base64url')
    if(actual.length!==expected.length||!timingSafeEqual(expected,actual))return null
    const order=JSON.parse(Buffer.from(value,'base64url').toString()) as Order
    if(!trackerFormat.test(order.tracker)||order.expires<=Date.now()||order.mode!==config.mode)return null
    return order
  }catch{return null}
}
type Amount={currency:string;amount:number}
type Tracker={token:string;state:string;client:string;mode:string;environment:string;purchase_totals?:{quote_amount?:Amount;base_amount?:Amount}}
async function api<T>(config:Config,path:string,body?:object):Promise<T>{
  const res=await fetch(config.apiHost+path,{
    method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(9000),cache:'no-store',
    headers:{'X-SFPY-MERCHANT-SECRET':config.secret,'Content-Type':'application/json',Accept:'application/json'},
    body:body?JSON.stringify(body):undefined
  })
  if(!res.ok)throw new Error('Payment service unavailable')
  return (await res.json()).data as T
}
function matches(t:Tracker,config:Config){
  // Quote is the customer currency. Settlement may be converted to PKR.
  const amount=t.purchase_totals?.quote_amount??t.purchase_totals?.base_amount
  return t.environment===config.mode && t.client===config.key && t.mode==='payment'
    && amount?.currency===config.currency && amount.amount===config.amountMinor
}
export async function startPayment(config:Config,account:string){
  const reference='IPU-'+randomUUID()
  const {tracker}=await api<{tracker:Tracker}>(config,'/order/payments/v3/',{
    merchant_api_key:config.key,mode:'payment',intent:'CYBERSOURCE',entry_mode:'raw',
    currency:config.currency,amount:config.amountMinor,metadata:{source:'hosted',order_id:reference,account,product:'premium_one_month'}
  })
  if(!trackerFormat.test(tracker.token)||!matches(tracker,config)||tracker.state!=='TRACKER_STARTED')throw new Error('Unexpected order')
  const tbt=await api<string>(config,'/client/passport/v1/token',{})
  if(!tbt || typeof tbt!=='string')throw new Error('Missing checkout token')
  const destination=new URL('/embedded/',config.checkoutHost)
  destination.search=new URLSearchParams({
    environment:config.mode,tracker:tracker.token,tbt,source:'hosted',
    redirect_url:config.origin+'/order/confirmation',cancel_url:config.origin+'/order/confirmation?cancel=1'
  }).toString()
  const cookie=encode({reference,account,mode:config.mode,tracker:tracker.token,expires:Date.now()+lifetime*1000},config)
  return {destination,cookie}
}
export async function verifyPayment(config:Config,order:Order){
  const {tracker}=await api<{tracker:Tracker}>(config,'/reporter/api/v1/payments/'+encodeURIComponent(order.tracker))
  if(tracker.token!==order.tracker||!matches(tracker,config))return 'unverified'
  if(tracker.state==='TRACKER_ENDED')return 'paid'
  if(['TRACKER_FAILED','TRACKER_EXPIRED','TRACKER_CANCELLED','TRACKER_CANCELED'].includes(tracker.state))return 'failed'
  return 'pending'
}
