export const premiumCents = 299
export const price = 'US$' + (premiumCents / 100).toFixed(2)
export const supportEmail =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || 'support@ipartyup.party'
export const securityEmail = 'security@ipartyup.party'
export const patreon = 'https://www.patreon.com/iPartyUp'
export const policyUpdated = ['December 21, 2026', '21 ديسمبر 2026'] as const
export const policies = {
  terms: ['Terms & Conditions', 'الشروط والأحكام'],
  privacy: ['Privacy Policy', 'سياسة الخصوصية'],
  refund: ['Refund Policy', 'سياسة الاسترداد'],
  return: ['Return Policy', 'سياسة الإرجاع'],
  cancellation: ['Cancellation Policy', 'سياسة الإلغاء'],
  delivery: ['Delivery Policy', 'سياسة التسليم'],
} as const
export type Policy = keyof typeof policies
export type PaymentMode = 'sandbox' | 'production' | 'off'
