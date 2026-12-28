import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.opencnc.calc',
  appName: 'Open CNC Calc',
  webDir: 'dist',
  android: {
    allowMixedContent: true
  }
};

export default config;
