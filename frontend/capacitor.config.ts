import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.machinesarathi.app',
  appName: 'Machine Sarathi',
  webDir: 'www',
  server: {
    // For development with local backend — allows HTTP on Android
    cleartext: true,
    allowNavigation: ['localhost', '10.0.2.2', '192.168.*.*']
  },
  android: {
    allowMixedContent: true
  }
};

export default config;