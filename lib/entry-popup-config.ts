/**
 * ₹39 assessment entry popup is paused while the limited-time plan offer modal runs.
 * After this date (IST), SiteEntryPopup may show the assessment popup again instead.
 */
export const ASSESSMENT_POPUP_RESUME_AT_MS = Date.parse('2027-01-10T00:00:00+05:30')

export function isAssessmentPopupPaused(nowMs: number = Date.now()): boolean {
  return nowMs < ASSESSMENT_POPUP_RESUME_AT_MS
}