import { Redirect } from 'expo-router'

/**
 * App entry point — immediately redirects to onboarding.
 * Expo Router handles the session check inside (onboarding)/index.tsx.
 */
export default function Index() {
  return <Redirect href="/(onboarding)/" />
}
