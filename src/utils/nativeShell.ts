import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'

/**
 * Native-only polish that stays out of the browser build's way.
 * Capacitor's config already sets these values; calling the plugin again keeps
 * them reliable after a cold restore or an orientation reset.
 */
export function initNativeShell(): void {
  if (!Capacitor.isNativePlatform()) return

  void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {})
  void StatusBar.setStyle({ style: Style.Light }).catch(() => {})
  if (Capacitor.getPlatform() === 'android') {
    void StatusBar.setBackgroundColor({ color: '#FFF8F3' }).catch(() => {})
  }

  void App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back()
    } else {
      void App.exitApp()
    }
  })
}

/** Register the small offline shell only for the website / PWA build. */
export function registerWebPwa(): void {
  if (!import.meta.env.PROD || Capacitor.isNativePlatform()) return
  if (!('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
