/** Query params set only on PayU success redirects — not on normal report/profile links. */
export const META_PURCHASE_REDIRECT_PARAMS = [
  'payment_success',
  'full_plan_payment_success',
  'booster_payment_success',
] as const

export function hasMetaPurchaseRedirectParam(search: string | URLSearchParams): boolean {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search
  return META_PURCHASE_REDIRECT_PARAMS.some((key) => params.get(key) === '1')
}