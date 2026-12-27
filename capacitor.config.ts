import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'top.ispace.happypinyin',
  appName: '快乐拼音',
  webDir: 'dist',
  backgroundColor: '#FFF8F3',
  android: {
    backgroundColor: '#FFF8F3',
    // Android 15+ draws edge to edge. Let Capacitor keep the WebView inside
    // the system bars while the CSS safe-area variables cover the notches.
    adjustMarginsForEdgeToEdge: 'auto',
  },
  ios: {
    backgroundColor: '#FFF8F3',
    contentInset: 'never',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#FFF8F3',
    },
    SplashScreen: {
      launchShowDuration: 800,
      launchAutoHide: true,
      launchFadeOutDuration: 200,
      backgroundColor: '#FFF8F3',
      showSpinner: false,
      androidScaleType: 'CENTER_INSIDE',
    },
  },
};

export default config;
