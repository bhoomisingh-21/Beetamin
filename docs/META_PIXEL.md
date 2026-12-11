# Meta Pixel — audit, implementation, testing

Dataset / Pixel ID: **1927548154604288** (env: `NEXT_PUBLIC_META_PIXEL_ID`)

## 1. Audit (pre-implementation)

### Stack

- **Next.js** App Router (`app/`), React 19, Clerk auth, PayU hosted checkout.
- **No** Meta Conversions API in repo (intentionally not added pending compliance review).

### Existing tracking (before this work)

| Layer | Role |
|--------|------|
| `components/analytics/AnalyticsScripts.tsx` | Meta base `fbq('init')` + initial **PageView**; GA4 + Clarity |
| `components/analytics/MetaPixelPageView.tsx` | **PageView** on client route changes |
| `components/analytics/GoogleTagManager.tsx` | **GTM** container `GTM-PL2MKBTD` (tags not in git) |
| `lib/analytics.ts` | **GA4 only** (`gtag`) — `trackEvent` does **not** call Meta |

### Funnel routes (consultation)

1. Pricing: `/#pricing` → `PricingSection` / `FullPlanBookingLink`
2. Registration: `/booking/checkout` or `/booking/checkout?plan=booster`
3. OTP: `POST /api/full-plan/send-otp`, `POST /api/full-plan/verify-otp`
4. PayU: `POST /api/payment/initiate` → browser form POST to PayU
5. Return: PayU **POST** → `POST /api/payment/success` or `POST /api/payment/failure`

### PayU verification (server-side)

`app/api/payment/success/route.ts`:

1. Parses PayU POST body.
2. **`verifyPayUResponseHash`** (`lib/payu.ts`) — rejects tampered callbacks.
3. Checks `status === 'success'` before activating rows.
4. **Idempotency**: `wasAlreadyActive` / `boosterWasAlreadyActive` on `purchases`; report rows skip re-fire when already `ready`/`generated`.
5. Updates Supabase (`purchases` / `paid_reports` / `clients`) then **302 redirect** to app.

Failure/cancel: `app/api/payment/failure/route.ts` and non-success branches in success route — **no** purchase activation.

### Gaps found

| Event | Before |
|--------|--------|
| PageView | Implemented (base + SPA); loaded on **all** deployments if pixel ID present |
| ViewContent | **Missing** |
| Lead | **Missing** (GA only on assessment quiz, not checkout OTP) |
| InitiateCheckout | **Missing** for Meta (GA `payment_initiated` only) |
| Purchase | **No `fbq('track','Purchase')` in codebase** |

### Spurious Purchase in Test Events (investigation)

- **No** `fbq('track', 'Purchase')` existed in application code prior to this implementation.
- Likely sources to check in **GTM** (`GTM-PL2MKBTD`): Meta tag firing on URL contains `payment_success`, `dataLayer` events, or duplicate Pixel ID.
- Client GA events on redirect query params (`BookingPageClient` `full_plan_payment_success`, `report` `payment_success`) do **not** call Meta — but **GTM may listen to dataLayer** if configured.
- **Recommendation**: In GTM, disable any Meta Purchase/Lead tags tied to URL parameters; rely on app-fired events below.

### Environment leakage

- Pixel previously defaulted to hardcoded ID even on localhost.
- **Now**: Pixel script loads on **canonical hosts only** (`thebeetamin.com`, `www.thebeetamin.com`) via request `Host` header (server) and `window.location.hostname` (client). Preview, localhost, and `*.vercel.app` are off unless `NEXT_PUBLIC_META_PIXEL_ENABLED=true`.

## 2. Implementation (files)

| File | Change |
|------|--------|
| `lib/meta-pixel-config.ts` | Server gate for injecting pixel script |
| `lib/meta-pixel.ts` | Client standard events (no PII) |
| `lib/meta-purchase-cookie.ts` | Signed httpOnly cookie after verified PayU success |
| `lib/meta-purchase-consume.ts` | Supabase validation + atomic `meta_pixel_purchase_fired_at` consume |
| `app/api/analytics/meta-purchase-event/route.ts` | Cookie + DB verify → one Purchase payload |
| `components/analytics/MetaPixelServer.tsx` | Host-aware pixel inject in `<head>` (dynamic routes) |
| `components/analytics/MetaPixelClientBootstrap.tsx` | Pixel on static/SSG pages (canonical host only) |
| `components/analytics/MetaPurchaseConsumer.tsx` | Fires **Purchase** only on PayU redirect query params + API confirm |
| `lib/meta-purchase-redirect.ts` | Detects post-payment URL params (not normal report links) |
| `components/analytics/AnalyticsScripts.tsx` | GA / Clarity (Meta moved to `MetaPixelServer`) |
| `components/analytics/MetaPixelPageView.tsx` | Host-gated SPA PageView |
| `components/booking/FullPlanCheckoutClient.tsx` | ViewContent on load; Lead after OTP OK |
| `components/payment/UpgradePlanButton.tsx` | InitiateCheckout before PayU redirect |
| `lib/start-report-payment-client.ts` | InitiateCheckout for ₹39 report |
| `app/api/payment/success/route.ts` | Set purchase cookie only after hash + success + first activation |
| `app/layout.tsx` | `MetaPurchaseConsumer` |
| `.env.example` | Meta env documentation |

### Event parameters (all non-sensitive)

- `content_name`: e.g. `consultation_full_plan`, `consultation_booster`, `health_report`
- `content_type` / `content_category`: `product`, `consultation` or `digital_product`
- `value`, `currency`: INR amounts from server constants (`rupeesForPaymentMode`)
- `eventID`: PayU **txnid** (transaction id, not PII) for Purchase deduplication

Never sent: name, email, phone, OTP, health answers, URL PII.

### Lead event — compliance note

- Fires only after **successful** `/api/full-plan/verify-otp` (consultation checkout).
- Payload is generic service registration only.
- Meta **Core Setup** / Health & Wellness may still classify or restrict Lead — monitor Events Manager.
- **Opt-in only**: set `NEXT_PUBLIC_META_LEAD_EVENT_ENABLED=true` after Meta Core Setup approval (default off).

## 3. Environment variables (Vercel production)

```env
NEXT_PUBLIC_META_PIXEL_ID=1927548154604288
COOKIE_SECRET=<required — signs meta purchase cookie>
# Initial deploy:
NEXT_PUBLIC_META_LEAD_EVENT_ENABLED=false
# Optional:
NEXT_PUBLIC_META_PIXEL_ENABLED=true   # force on non-prod for testing
META_PURCHASE_CONSUME_ENABLED=false   # disable Purchase API only (payments unaffected)
```

**Before Purchase events:** run `supabase/manual/add_meta_pixel_purchase_fired_at.sql` on production Supabase.

## 4. Test plan (Meta Events Manager + Pixel Helper)

Use **Test events** in Events Manager. Do not use real customer payments for failure paths (use PayU sandbox / cancel).

| Step | Action | Expected Meta event |
|------|--------|---------------------|
| 1 | Open `https://www.thebeetamin.com` | PageView (once per load) |
| 2 | Navigate to `/blog` via link | PageView (no duplicate on first paint) |
| 3 | Open `/booking/checkout?plan=booster` signed in | ViewContent |
| 4 | Complete OTP verify | Lead (if enabled) |
| 5 | Click Continue to PayU (after initiate 200) | InitiateCheckout |
| 6 | PayU **failure** / cancel | **No** Purchase |
| 7 | PayU **success** (sandbox) after server activates | Purchase **once** (`eventID` = txnid) |
| 8 | Refresh success landing page | **No** second Purchase |
| 9 | Repeat PayU success POST (duplicate callback) | **No** second Purchase |
| 10 | `localhost:3000` | **No** pixel (unless `META_PIXEL_ENABLED=true`) |
| 11 | `*.vercel.app` preview | **No** pixel (unless forced) |

**Not claimed as tested** until you run the above on production or test events after deploy.

## 5. Remaining issues

1. **GTM container** not in repo — audit for duplicate Pixel / Purchase in [tagmanager.google.com](https://tagmanager.google.com).
2. **Conversions API** not implemented (per compliance scope).
3. **Lead** may need to be disabled if Meta flags restricted health lead data.
4. Run `supabase/manual/add_purchases_session_columns.sql` if booster checkout reserve fails (separate from pixel).