import { NextResponse } from 'next/server'

/**
 * Android App Links statement. Set ANDROID_ASSETLINKS_SHA256 to the
 * colon-separated SHA-256 of the Play App Signing certificate (Play Console
 * → App integrity). Until that is set, this returns an empty list so the
 * website does not advertise a fingerprint we do not control.
 */
export function GET() {
  const raw = process.env.ANDROID_ASSETLINKS_SHA256?.trim() ?? ''
  const fingerprints = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  if (fingerprints.length === 0) {
    return NextResponse.json([], {
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return NextResponse.json(
    [
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: 'in.thebeetamin.app',
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ],
    { headers: { 'Content-Type': 'application/json' } },
  )
}
