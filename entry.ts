// Polyfill browser globals for packages that check for web environment
// (expo-router v6 includes @expo/metro-runtime which references `document`)
if (typeof document === 'undefined') {
  (global as any).document = {
    createElement: (tag: string) => ({
      style: {},
      tagName: (tag ?? '').toUpperCase(),
      setAttribute: () => {},
      getAttribute: () => null,
      appendChild: () => {},
    }),
    documentElement: { style: {} },
    getElementsByTagName: () => [],
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
    head: null,
    body: null,
  }
}

import 'expo-router/entry'
