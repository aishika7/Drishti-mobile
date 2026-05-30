import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import { Camera, Mic, MapPin, Check } from 'lucide-react-native'
import { Camera as ExpoCamera } from 'expo-camera'
import * as Location from 'expo-location'
import { Audio } from 'expo-av'
import { GlassCard } from '@/components/ui/GlassCard'
import { NeonButton } from '@/components/ui/NeonButton'
import { useAppStore } from '@/stores'
import { authApi } from '@/services/api.service'
import * as SecureStore from 'expo-secure-store'
import * as Crypto from 'expo-crypto'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'
import { Platform } from 'react-native'

const DEVICE_ID_KEY = 'drishti_device_id'

const permissionItems = [
  {
    Icon: Camera,
    title: 'Camera Access',
    description: 'Required for real-time object detection and navigation assistance',
    key: 'camera' as const,
    color: Colors.primary,
  },
  {
    Icon: Mic,
    title: 'Microphone Access',
    description: 'Enables voice commands and AI conversation features',
    key: 'microphone' as const,
    color: Colors.success,
  },
  {
    Icon: MapPin,
    title: 'Location Access',
    description: 'Provides contextual guidance and emergency location sharing',
    key: 'location' as const,
    color: Colors.primary,
  },
]

export default function PermissionsScreen() {
  const [granted, setGranted] = useState({
    camera: false,
    microphone: false,
    location: false,
  })
  const [loading, setLoading] = useState(false)
  const { setPermissions, setSession } = useAppStore()

  const requestPermission = async (key: 'camera' | 'microphone' | 'location') => {
    try {
      let status: string

      if (key === 'camera') {
        const result = await ExpoCamera.requestCameraPermissionsAsync()
        status = result.status
      } else if (key === 'microphone') {
        const result = await Audio.requestPermissionsAsync()
        status = result.status
      } else {
        const result = await Location.requestForegroundPermissionsAsync()
        status = result.status
      }

      const isGranted = status === 'granted'
      setGranted((prev: { camera: boolean; microphone: boolean; location: boolean }) => ({ ...prev, [key]: isGranted }))

      if (!isGranted) {
        Alert.alert(
          'Permission Required',
          `${key.charAt(0).toUpperCase() + key.slice(1)} access is needed for Drishti AI to work properly. Please enable it in your device settings.`,
          [{ text: 'OK' }]
        )
      }
    } catch (err) {
      console.warn('Permission error:', err)
    }
  }

  const handleContinue = async () => {
    setLoading(true)
    try {
      // Get or create device ID
      let deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY)
      if (!deviceId) {
        deviceId = `device_${Date.now()}_${Math.random().toString(36).slice(2)}`
        await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId)
      }

      // Create/resume guest session
      const session = await authApi.createGuestSession({
        deviceId,
        platform: Platform.OS === 'ios' ? 'IOS' : Platform.OS === 'android' ? 'ANDROID' : 'WEB',
        appVersion: '1.0.0',
      })

      setSession(session.sessionId, session.userId, session.isNewUser)
      setPermissions(granted)

      router.replace('/(main)/')
    } catch (err) {
      console.error('Failed to create session:', err)
      // Still navigate even if session creation fails (offline support)
      router.replace('/(main)/')
    } finally {
      setLoading(false)
    }
  }

  const allGranted = Object.values(granted).every(Boolean)

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Enable Permissions</Text>
        <Text style={styles.subtitle}>
          Drishti AI needs these permissions to provide the best accessibility experience.
        </Text>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {permissionItems.map(({ Icon, title, description, key, color }) => (
          <GlassCard
            key={key}
            glow={granted[key]}
            style={styles.card}
          >
            <View style={styles.cardContent}>
              <View style={[styles.iconBg, { backgroundColor: `${color}20` }]}>
                <Icon size={32} color={granted[key] ? color : Colors.mutedForeground} strokeWidth={1.5} />
              </View>

              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardDesc}>{description}</Text>
              </View>

              <TouchableOpacity
                onPress={() => requestPermission(key)}
                style={[
                  styles.grantBtn,
                  granted[key] && { backgroundColor: color, borderColor: color },
                ]}
              >
                {granted[key] && <Check size={24} color="#fff" strokeWidth={3} />}
              </TouchableOpacity>
            </View>
          </GlassCard>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <NeonButton
          onPress={handleContinue}
          size="lg"
          style={{ width: '100%' }}
          disabled={!allGranted}
          loading={loading}
        >
          Continue to App
        </NeonButton>

        {!allGranted && (
          <Text style={styles.hint}>Please grant all permissions to continue</Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: { marginBottom: Spacing.xl },
  title: {
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: FontSize.lg,
    color: Colors.mutedForeground,
    lineHeight: 28,
  },
  list: { flex: 1 },
  card: { marginBottom: Spacing.md },
  cardContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconBg: {
    width: 60,
    height: 60,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardText: { flex: 1 },
  cardTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: FontSize.base,
    color: Colors.mutedForeground,
    lineHeight: 22,
  },
  grantBtn: {
    width: 52,
    height: 52,
    borderRadius: Radius.xl,
    borderWidth: 2,
    borderColor: Colors.muted,
    backgroundColor: 'rgba(55, 65, 81, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  footer: { paddingTop: Spacing.md, gap: Spacing.sm },
  hint: {
    textAlign: 'center',
    color: Colors.mutedForeground,
    fontSize: FontSize.base,
    marginTop: 4,
  },
})
