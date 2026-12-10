'use client'

import { DeficiencyPopup } from '@/components/DeficiencyPopup'
import { OfferPromoPopup } from '@/components/OfferPromoPopup'
import { isAssessmentPopupPaused } from '@/lib/entry-popup-config'

/** Single entry modal — offer promo now; ₹39 assessment popup resumes after pause date. */
export function SiteEntryPopup() {
  if (isAssessmentPopupPaused()) {
    return <OfferPromoPopup />
  }
  return <DeficiencyPopup />
}