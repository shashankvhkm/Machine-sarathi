import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.stitchingmachinesarathi.app',
  appName: 'Stitching Machine Sarathi',
  webDir: 'www',
  server: {
    // For development with local backend — allows HTTP on Android
    cleartext: true,
    allowNavigation: ['localhost', '10.0.2.2', '192.168.*.*', '3.7.57.37']
  },
  android: {
    allowMixedContent: true
  }
};

export default config;