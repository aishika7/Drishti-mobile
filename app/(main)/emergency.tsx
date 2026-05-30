import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Phone, MapPin, AlertCircle, Share2, Plus } from 'lucide-react-native'
import { GlassCard } from '@/components/ui/GlassCard'
import { NeonButton } from '@/components/ui/NeonButton'
import { useAppStore } from '@/stores'
import { emergencyApi } from '@/services/api.service'
import * as Location from 'expo-location'
import * as Haptics from 'expo-haptics'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'
import { useQuery, useMutation } from '@tanstack/react-query'
import type { EmergencyContact } from '@drishti/types'

const HOLD_DURATION = 3000 // 3 second hold to activate SOS

export default function EmergencyScreen() {
  const [sosActive, setSosActive] = useState(false)
  const [holding, setHolding] = useState(false)
  const [holdProgress, setHoldProgress] = useState(0)
  const holdTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const { sessionId, userId } = useAppStore()

  // Fetch emergency contacts
  const { data: contactsData, refetch: refetchContacts } = useQuery({
    queryKey: ['emergency-contacts', userId],
    queryFn: () => userId ? emergencyApi.getContacts(userId) : null,
    enabled: !!userId,
  })

  const contacts: EmergencyContact[] = contactsData?.contacts ?? [
    { id: 'default-1', name: 'Emergency Services', phone: '112', isPrimary: true },
  ]

  // SOS mutation
  const sosMutation = useMutation({
    mutationFn: async () => {
      let location: { lat?: number; lng?: number; address?: string } | undefined

      try {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
        location = { lat: loc.coords.latitude, lng: loc.coords.longitude }
      } catch {
        console.warn('Could not get location for SOS')
      }

      return emergencyApi.sos({ sessionId: sessionId ?? 'guest', location })
    },
    onSuccess: () => {
      setSosActive(true)
      Alert.alert('SOS Activated', 'Emergency alert has been logged. Contact your emergency contacts immediately.', [
        { text: 'OK' }
      ])
    },
    onError: () => {
      Alert.alert('SOS Note', 'Could not connect to server, but call 112 immediately if in danger.')
    },
  })

  const startHold = () => {
    setHolding(true)
    setHoldProgress(0)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    const start = Date.now()
    holdTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / HOLD_DURATION, 1)
      setHoldProgress(progress)

      if (progress >= 1) {
        clearInterval(holdTimerRef.current!)
        setHolding(false)
        setHoldProgress(0)
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        sosMutation.mutate()
      }
    }, 50)
  }

  const cancelHold = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current)
    }
    setHolding(false)
    setHoldProgress(0)
  }

  const callContact = (phone: string) => {
    Linking.openURL(`tel:${phone}`)
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* SOS button */}
        <GlassCard style={[styles.sosCard, sosActive && styles.sosCardActive]}>
          <View style={styles.sosCenter}>
            <TouchableOpacity
              onPressIn={startHold}
              onPressOut={cancelHold}
              style={[styles.sosButton, holding && styles.sosButtonHolding]}
            >
              {/* Progress ring */}
              {holding && (
                <View
                  style={[
                    styles.progressRing,
                    { borderColor: `${Colors.destructive}${Math.round(holdProgress * 255).toString(16).padStart(2, '0')}` }
                  ]}
                />
              )}
              <AlertCircle size={64} color={Colors.destructive} strokeWidth={1.5} />
            </TouchableOpacity>

            <Text style={styles.sosTitle}>{sosActive ? 'SOS ACTIVATED' : 'SOS Alert'}</Text>
            <Text style={styles.sosSubtitle}>
              {holding
                ? `Hold... ${Math.round((1 - holdProgress) * 3)}s`
                : sosActive
                ? 'Emergency services notified'
                : 'Press and hold 3 seconds to activate'}
            </Text>
          </View>
        </GlassCard>

        {/* Location */}
        <GlassCard glow style={styles.locationCard}>
          <View style={styles.locationRow}>
            <View style={styles.locationIcon}>
              <MapPin size={24} color={Colors.primary} />
            </View>
            <View style={styles.locationText}>
              <Text style={styles.locationTitle}>Location Tracking</Text>
              <View style={styles.locationStatus}>
                <View style={styles.locationDot} />
                <Text style={styles.locationStatusText}>Active</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Emergency Contacts */}
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        {contacts.map((contact) => (
          <GlassCard key={contact.id} style={styles.contactCard}>
            <View style={styles.contactRow}>
              <View style={[styles.contactIcon, { backgroundColor: contact.isPrimary ? `${Colors.destructive}20` : `${Colors.primary}20` }]}>
                <Phone size={24} color={contact.isPrimary ? Colors.destructive : Colors.primary} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
              <TouchableOpacity
                onPress={() => callContact(contact.phone)}
                style={[styles.callBtn, { backgroundColor: contact.isPrimary ? Colors.destructive : Colors.primary }]}
              >
                <Phone size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </GlassCard>
        ))}

        <NeonButton variant="ghost" style={styles.shareBtn}>
          <Share2 size={18} color={Colors.primary} />
          {'  Share Live Location'}
        </NeonButton>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: `${Colors.destructive}20`,
  },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, color: Colors.destructive },
  scroll: { flex: 1, padding: Spacing.lg },
  sosCard: { marginBottom: Spacing.md, borderColor: `${Colors.destructive}30` },
  sosCardActive: { borderColor: Colors.destructive, borderWidth: 2 },
  sosCenter: { alignItems: 'center', paddingVertical: Spacing.xl },
  sosButton: {
    width: 140, height: 140,
    borderRadius: 70,
    backgroundColor: `${Colors.destructive}20`,
    borderWidth: 4,
    borderColor: `${Colors.destructive}40`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  sosButtonHolding: { borderColor: Colors.destructive },
  progressRing: {
    position: 'absolute',
    width: 154, height: 154,
    borderRadius: 77,
    borderWidth: 4,
  },
  sosTitle: { fontSize: FontSize['3xl'], fontWeight: FontWeight.bold, color: Colors.destructive, marginBottom: 8 },
  sosSubtitle: { fontSize: FontSize.lg, color: Colors.foreground, textAlign: 'center' },
  locationCard: { marginBottom: Spacing.md, padding: Spacing.md },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  locationIcon: {
    width: 48, height: 48, borderRadius: Radius.xl,
    backgroundColor: `${Colors.primary}20`,
    alignItems: 'center', justifyContent: 'center',
  },
  locationText: { flex: 1 },
  locationTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.foreground, marginBottom: 4 },
  locationStatus: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  locationStatusText: { color: Colors.success, fontSize: FontSize.sm },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  contactCard: { marginBottom: Spacing.sm, padding: Spacing.md },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  contactIcon: {
    width: 48, height: 48, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
  },
  contactInfo: { flex: 1 },
  contactName: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.foreground },
  contactPhone: { fontSize: FontSize.sm, color: Colors.mutedForeground, marginTop: 2 },
  callBtn: {
    width: 48, height: 48, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
  },
  shareBtn: { width: '100%', marginTop: Spacing.md },
})
