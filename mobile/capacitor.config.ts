import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Hosted hybrid: the WebView loads the live Next.js site.
 * Local `www/` is only the offline fallback before the remote URL loads.
 */
const config: CapacitorConfig = {
  appId: 'in.thebeetamin.app',
  appName: 'TheBeetamin',
  webDir: 'www',
  server: {
    url: 'https://www.thebeetamin.com/app/login',
    androidScheme: 'https',
    cleartext: false,
    allowNavigation: [
      'www.thebeetamin.com',
      'thebeetamin.com',
      '*.thebeetamin.com',
      '*.clerk.accounts.dev',
      '*.clerk.com',
      'accounts.google.com',
      '*.google.com',
      '*.payu.in',
      'secure.payu.in',
      'test.payu.in',
      '*.supabase.co',
    ],
  },
  android: {
    allowMixedContent: false,
    appendUserAgent: 'TheBeetaminApp',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#F6F3EC',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
  },
}

export default config
