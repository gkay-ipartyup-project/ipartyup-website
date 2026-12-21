import { NextResponse } from 'next/server'
import { paymentConfig, startPayment, orderCookieName, lifetime } from '@/lib/safepay'

const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}
export async function POST(request:Request){
  const config=paymentConfig()
  if(!config)return new Response('Checkout unavailable',{status:503,headers})
  if(request.headers.get('origin')!==config.origin)return new Response(null,{status:403,headers})
  const redirect=(url:string|URL)=>NextResponse.redirect(url,{status:303,headers})
  const invalid=()=>redirect(config.origin+'/checkout?error=details')
  if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') ||
      Number(request.headers.get('content-length'))>1024)return invalid()
  try{
    const form=await request.formData()
    const account=String(form.get('account')??'').trim().replace(/^@/,'')
    if(!/^[\p{L}\p{N}_.-]{1,40}$/u.test(account)||form.get('consent')!=='yes'||form.get('mode')!==config.mode)return invalid()
    const {destination,cookie}=await startPayment(config,account)
    const response=redirect(destination)
    response.cookies.set(orderCookieName(config),cookie,{secure:config.isHttps,httpOnly:true,sameSite:'lax',path:'/',maxAge:lifetime})
    return response
  }catch{return redirect(config.origin+'/checkout?error=payment')}
}
