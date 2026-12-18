'use client'

import { useEffect } from 'react'

/**
 * Runs only inside the Capacitor Android WebView.
 * The website in a normal browser never sees Capacitor.isNativePlatform().
 */
export function NativeAppShell() {
  useEffect(() => {
    let cancelled = false
    let removeBack: (() => void) | undefined

    async function boot() {
      const { Capacitor } = await import('@capacitor/core')
      if (!Capacitor.isNativePlatform()) return
      if (cancelled) return

      document.documentElement.dataset.nativeApp = Capacitor.getPlatform()

      const { StatusBar, Style } = await import('@capacitor/status-bar')
      try {
        await StatusBar.setBackgroundColor({ color: '#F4F7F5' })
        await StatusBar.setStyle({ style: Style.Light })
        await StatusBar.setOverlaysWebView({ overlay: false })
      } catch {
        /* Status bar plugin is Android-only at runtime. */
      }

      const { App } = await import('@capacitor/app')
      const handle = await App.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back()
          return
        }
        void App.exitApp()
      })
      removeBack = () => {
        void handle.remove()
      }
    }

    void boot()
    return () => {
      cancelled = true
      removeBack?.()
      delete document.documentElement.dataset.nativeApp
    }
  }, [])

  return null
}
