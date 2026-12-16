'use client'

import { usePathname } from 'next/navigation'
import { DeficiencyPopup } from '@/components/DeficiencyPopup'
import { OfferPromoPopup } from '@/components/OfferPromoPopup'
import { isAssessmentPopupPaused } from '@/lib/entry-popup-config'

/** Single entry modal — offer promo now; ₹39 assessment popup resumes after pause date. */
export function SiteEntryPopup() {
  const pathname = usePathname()
  if (pathname.startsWith('/app')) return null
  if (isAssessmentPopupPaused()) {
    return <OfferPromoPopup />
  }
  return <DeficiencyPopup />
}