/** Strike-price promos — pricing section + entry popup. */
export const CORE_PLAN_PRICING = {
  priceInr: 3999,
  listPriceInr: 9999,
} as const

export const PRICING_OFFER_VALID_UNTIL = 'Offer valid till 3rd Jan 2027' as const

export function pricingPercentOff(priceInr: number, listPriceInr: number): number {
  if (listPriceInr <= priceInr) return 0
  return Math.round((1 - priceInr / listPriceInr) * 100)
}