import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gaozhong.xueqing',
  appName: '高中错题学情',
  webDir: 'dist',
  android: {
    backgroundColor: '#eef2fb',
    allowMixedContent: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
