import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { Inter, Newsreader, Plus_Jakarta_Sans } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import {
  FAQJsonLd,
  MedicalServiceJsonLd,
  OrganizationJsonLd,
  PricingProductsJsonLd,
  SiteNavigationJsonLd,
  WebSiteJsonLd,
} from '@/components/JsonLd'
import { AhrefsAnalyticsHead, AnalyticsScripts } from '@/components/analytics/AnalyticsScripts'
import { MetaPixelClientBootstrap } from '@/components/analytics/MetaPixelClientBootstrap'
import { MetaPixelHead, MetaPixelNoscript } from '@/components/analytics/MetaPixelServer'
import { MetaPixelPageView } from '@/components/analytics/MetaPixelPageView'
import { MetaPurchaseConsumer } from '@/components/analytics/MetaPurchaseConsumer'
import {
  GoogleTagManagerBody,
  GoogleTagManagerHead,
} from '@/components/analytics/GoogleTagManager'
import { AssessmentProfileSync } from '@/components/AssessmentProfileSync'
import { NativeAppShell } from '@/components/native/NativeAppShell'
import { SiteEntryPopup } from '@/components/SiteEntryPopup'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { CrawlableSiteNav } from '@/components/seo/CrawlableSiteNav'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  style: ['normal', 'italic'],
  weight: ['400', '500', '600'],
})
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-app',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

const signInUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL ?? '/sign-in'
const signUpUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL ?? '/sign-up'

/** OAuth return URLs must match these origins (add preview hostnames as plain strings if needed). */
const allowedRedirectOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://thebeetamin.com',
  'https://www.thebeetamin.com',
  'https://clerk.thebeetamin.com',
]

export const metadata: Metadata = {
  metadataBase: new URL('https://www.thebeetamin.com'),

  title: {
    default: 'TheBeetamin — Your Personalised Deficiency Recovery Platform for India',
    template: '%s | TheBeetamin',
  },

  description:
    'Fix Vitamin D, Iron, B12 and Omega-3 deficiencies with a personalised recovery report, Indian meal plan, and expert nutritionist sessions — Dr. Priya Sharma. Built for India.',

  keywords: [
    'nutrient deficiency test India',
    'personalised nutrition plan India',
    'vitamin deficiency report',
    'online nutritionist consultation India',
    'health consultation India',
    'fix vitamin D deficiency India',
    'iron deficiency diet plan',
    'B12 deficiency India',
    'omega 3 deficiency',
    'TheBeetamin',
    'nutrition expert India',
    'deficiency recovery plan',
  ],

  authors: [{ name: 'Dr. Priya Sharma', url: 'https://thebeetamin.com' }],
  creator: 'TheBeetamin',
  publisher: 'TheBeetamin',

  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.thebeetamin.com',
    siteName: 'TheBeetamin',
    title: 'TheBeetamin — Your Personalised Deficiency Recovery Platform for India',
    description:
      'Fix Vitamin D, Iron, B12 and Omega-3 deficiencies with a personalised recovery report, Indian meal plan, and expert nutritionist sessions — Dr. Priya Sharma. Built for India.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'TheBeetamin — Personalised Deficiency Recovery',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'TheBeetamin — Your Personalised Deficiency Recovery Platform for India',
    description:
      'Fix Vitamin D, Iron, B12 and Omega-3 deficiencies with a personalised recovery report, Indian meal plan, and expert nutritionist sessions. Built for India.',
    images: ['/og-image.png'],
    creator: '@thebeetamin',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  alternates: {
    canonical: 'https://www.thebeetamin.com',
  },

  applicationName: 'TheBeetamin',

  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },

  manifest: '/site.webmanifest',

  verification: {
    google: 'vocZ7ntJQnQy1wZGHbcNnCmxCMPrv-CchCUruZsYP_Q',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ua = (await headers()).get('user-agent') ?? ''
  const nativeApp = ua.includes('TheBeetaminApp')

  return (
    <ClerkProvider
      signInUrl={signInUrl}
      signUpUrl={signUpUrl}
      allowedRedirectOrigins={allowedRedirectOrigins}
    >
      <html lang="en" className="antialiased">
        <head>
          {nativeApp ? null : (
            <>
              <GoogleTagManagerHead />
              <AhrefsAnalyticsHead />
              <MetaPixelHead />
            </>
          )}
        </head>
        <body className={`${inter.className} ${newsreader.variable} ${jakarta.variable} overflow-x-hidden bg-[#010803] text-white`}>
          <script
            dangerouslySetInnerHTML={{
              __html:
                "if(navigator.userAgent.indexOf('TheBeetaminApp')!==-1){document.documentElement.setAttribute('data-native-app','android')}",
            }}
          />
          {nativeApp ? null : (
            <>
              <MetaPixelNoscript />
              <GoogleTagManagerBody />
              <AnalyticsScripts />
              <MetaPixelClientBootstrap />
              <MetaPixelPageView />
              <MetaPurchaseConsumer />
            </>
          )}
          <WebSiteJsonLd />
          <OrganizationJsonLd />
          <MedicalServiceJsonLd />
          <SiteNavigationJsonLd />
          <FAQJsonLd />
          <PricingProductsJsonLd />
          <CrawlableSiteNav />
          <AssessmentProfileSync />
          <NativeAppShell />
          {nativeApp ? null : (
            <>
              <SiteEntryPopup />
              <LanguageSwitcher />
            </>
          )}
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
