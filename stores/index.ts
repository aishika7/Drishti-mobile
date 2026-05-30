import { create } from 'zustand'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { UserSettings, VoicePreference } from '@drishti/types'

// ─────────────────────────────────────────────────────────────────────────────
// App Store — session state, connectivity, shared UI state
// ─────────────────────────────────────────────────────────────────────────────

interface AppState {
  // Session
  sessionId: string | null
  userId: string | null
  isNewUser: boolean
  // Connectivity
  isOnline: boolean
  isAIServiceOnline: boolean
  // Permissions
  cameraPermission: boolean
  microphonePermission: boolean
  locationPermission: boolean
  // Actions
  setSession: (sessionId: string, userId: string, isNewUser: boolean) => void
  clearSession: () => void
  setOnline: (online: boolean) => void
  setAIServiceOnline: (online: boolean) => void
  setPermissions: (permissions: {
    camera?: boolean
    microphone?: boolean
    location?: boolean
  }) => void
}

export const useAppStore = create<AppState>((set) => ({
  sessionId: null,
  userId: null,
  isNewUser: false,
  isOnline: true,
  isAIServiceOnline: false,
  cameraPermission: false,
  microphonePermission: false,
  locationPermission: false,

  setSession: (sessionId, userId, isNewUser) =>
    set({ sessionId, userId, isNewUser }),

  clearSession: () =>
    set({ sessionId: null, userId: null, isNewUser: false }),

  setOnline: (isOnline) => set({ isOnline }),

  setAIServiceOnline: (isAIServiceOnline) => set({ isAIServiceOnline }),

  setPermissions: ({ camera, microphone, location }) =>
    set((state) => ({
      cameraPermission: camera ?? state.cameraPermission,
      microphonePermission: microphone ?? state.microphonePermission,
      locationPermission: location ?? state.locationPermission,
    })),
}))

// ─────────────────────────────────────────────────────────────────────────────
// Settings Store — persisted to AsyncStorage
// ─────────────────────────────────────────────────────────────────────────────

const SETTINGS_STORAGE_KEY = '@drishti/settings'
const VOICE_STORAGE_KEY = '@drishti/voice'

interface SettingsState {
  settings: UserSettings
  voice: VoicePreference
  isLoaded: boolean
  // Actions
  loadFromStorage: () => Promise<void>
  updateSettings: (partial: Partial<UserSettings>) => void
  updateVoice: (partial: Partial<VoicePreference>) => void
}

const DEFAULT_SETTINGS: UserSettings = {
  detectionSensitivity: 75,
  verbosityLevel: 2,
  darkMode: true,
  hapticFeedback: true,
  frameIntervalMs: 2000,
  language: 'en-US',
  highContrastMode: false,
}

const DEFAULT_VOICE: VoicePreference = {
  speed: 1.0,
  pitch: 1.0,
  volume: 1.0,
  language: 'en-US',
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  voice: DEFAULT_VOICE,
  isLoaded: false,

  loadFromStorage: async () => {
    try {
      const [settingsJson, voiceJson] = await Promise.all([
        AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
        AsyncStorage.getItem(VOICE_STORAGE_KEY),
      ])
      set({
        settings: settingsJson ? { ...DEFAULT_SETTINGS, ...JSON.parse(settingsJson) } : DEFAULT_SETTINGS,
        voice: voiceJson ? { ...DEFAULT_VOICE, ...JSON.parse(voiceJson) } : DEFAULT_VOICE,
        isLoaded: true,
      })
    } catch (err) {
      console.warn('[SettingsStore] Failed to load from storage:', err)
      set({ isLoaded: true })
    }
  },

  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial }
    set({ settings: next })
    // Persist asynchronously — don't block UI
    void AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next))
  },

  updateVoice: (partial) => {
    const next = { ...get().voice, ...partial }
    set({ voice: next })
    void AsyncStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(next))
  },
}))
