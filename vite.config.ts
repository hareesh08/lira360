import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/**
 * Dev-only browser preview of the React Native UI.
 *
 * `react-native` is aliased to `web/reactNative.ts` (react-native-web + a native
 * module registry stub); `react-native-safe-area-context` is aliased to
 * `web/safeArea.tsx` so the phone frame can inject notch insets.
 * Nothing here is part of the Android build.
 */
export default defineConfig({
  root: resolve(process.cwd(), 'web'),
  resolve: {
    alias: {
      'react-native-safe-area-context': resolve(process.cwd(), 'web/safeArea.tsx'),
      'react-native': resolve(process.cwd(), 'web/reactNative.ts'),
    },
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.jsx', '.js', '.json'],
    dedupe: ['react', 'react-dom', 'react-native-web'],
  },
  define: {
    __DEV__: 'true',
    global: 'globalThis',
    'process.env.NODE_ENV': JSON.stringify('development'),
  },
  esbuild: {
    jsx: 'automatic',
    loader: 'tsx',
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
      resolveExtensions: ['.web.js', '.js', '.jsx', '.ts', '.tsx'],
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    open: false,
  },
});
