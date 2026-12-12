/**
 * Dev preview shim for `react-native`.
 *
 * `react-native-web` covers nearly everything the app uses, but not the native
 * module registry. `src/specs/NativeLocalStore.ts` asks for it, and the storage
 * layer already degrades gracefully when the module is absent (`if (store)`),
 * so returning `null` here is exactly the desktop behaviour we want.
 */
export * from 'react-native-web';

const missingModule = {
  get: () => null,
  getEnforcing: () => null,
};

export const TurboModuleRegistry = missingModule;
