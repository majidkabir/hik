import type { CapacitorConfig } from '@capacitor/cli';

const paper = '#fbf6e6';

const config: CapacitorConfig = {
  appId: 'com.majidkabir.hik',
  appName: 'Hik',
  webDir: 'dist',
  backgroundColor: paper, // behind the web view, so there is no white frame before the first drawing
  zoomEnabled: false,
  loggingBehavior: 'debug',
  ios: { contentInset: 'never', scrollEnabled: false, allowsLinkPreview: false },
  // the question for stars is only for the App Store, so Android does not get Google's library for it
  android: { allowMixedContent: false, includePlugins: ['@capacitor/app', '@capacitor/filesystem', '@capacitor/haptics', '@capacitor/preferences', '@capacitor/share'] },
  plugins: {
    SystemBars: { hidden: true, animation: 'NONE', insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
    // Part of Capacitor, never used here. Tonight's street (src/app/board.ts) talks through the web view itself.
    CapacitorHttp: { disabled: true },
    CapacitorCookies: { disabled: true },
  },
};

export default config;
