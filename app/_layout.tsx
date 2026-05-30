import { Stack } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { useSettingsStore } from '@/stores'

// Polyfill document for web-specific libraries running on native (like @expo/metro-runtime)
if (typeof document === 'undefined') {
  (global as any).document = {
    createElement: () => ({ style: {} }),
    head: { appendChild: () => {} },
    documentElement: { style: {} },
    querySelector: () => null,
  };
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000, // 30s — don't refetch unless stale
      gcTime: 5 * 60_000, // 5 min cache
    },
  },
})

export default function RootLayout() {
  const loadFromStorage = useSettingsStore((s) => s.loadFromStorage)

  useEffect(() => {
    void loadFromStorage()
  }, [loadFromStorage])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" backgroundColor="#0B1120" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(main)" />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}
