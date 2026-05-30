import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native'
import { router } from 'expo-router'
import { Camera, FileText, MessageSquare, Phone, User, Bell, Mic, Settings, ChevronRight } from 'lucide-react-native'
import { GlassCard } from '@/components/ui/GlassCard'
import { useAppStore } from '@/stores'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'
import { SafeAreaView } from 'react-native-safe-area-context'

const quickActions = [
  { Icon: Camera, label: 'Scan', color: Colors.primary, bg: `${Colors.primary}20`, route: '/(main)/detection' },
  { Icon: FileText, label: 'Read Text', color: Colors.success, bg: `${Colors.success}20`, route: '/(main)/ocr' },
  { Icon: MessageSquare, label: 'Ask AI', color: Colors.primary, bg: `${Colors.primary}20`, route: '/(main)/assistant' },
  { Icon: Phone, label: 'Emergency', color: Colors.destructive, bg: `${Colors.destructive}20`, route: '/(main)/emergency' },
] as const

export default function HomeDashboard() {
  const { isAIServiceOnline } = useAppStore()

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarContainer}>
            <User size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.welcomeText}>Welcome back</Text>
            <Text style={styles.appTitle}>Drishti AI</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push('/(main)/settings')} style={styles.settingsBtn}>
          <Settings size={22} color={Colors.foreground} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Status card */}
        <GlassCard glow style={styles.statusCard}>
          <Text style={styles.statusTitle}>Good Morning</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: isAIServiceOnline ? Colors.success : Colors.destructive }]} />
            <Text style={[styles.statusText, { color: isAIServiceOnline ? Colors.success : Colors.mutedForeground }]}>
              {isAIServiceOnline ? 'All systems active' : 'Backend connected'}
            </Text>
          </View>
        </GlassCard>

        {/* Camera preview card */}
        <GlassCard style={styles.cameraCard}>
          <View style={styles.cameraPreview}>
            {/* Detection overlay (visual demo) */}
            <View style={styles.cameraCenter}>
              <Camera size={64} color={Colors.primary} strokeWidth={1.5} style={{ opacity: 0.5 }} />
              <Text style={styles.cameraText}>Live Camera Preview</Text>
            </View>
            {/* Sample detection badges */}
            <View style={[styles.detectionBadge, { top: 32, left: 32, backgroundColor: Colors.primary }]}>
              <Text style={styles.badgeText}>Person</Text>
            </View>
            <View style={[styles.detectionBadge, { top: 80, right: 32, backgroundColor: Colors.success }]}>
              <Text style={styles.badgeText}>Vehicle</Text>
            </View>
            <View style={[styles.detectionBadge, { bottom: 32, alignSelf: 'center', backgroundColor: Colors.destructive }]}>
              <Text style={styles.badgeText}>Stairs</Text>
            </View>
            {/* Live indicator */}
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/(main)/detection')}
            style={styles.startDetectionBtn}
          >
            <Text style={styles.startDetectionText}>Start Live Detection</Text>
            <ChevronRight size={20} color={Colors.primary} />
          </TouchableOpacity>
        </GlassCard>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map(({ Icon, label, color, bg, route }) => (
            <GlassCard key={label} onPress={() => router.push(route as any)} style={styles.actionCard}>
              <View style={[styles.actionIconBg, { backgroundColor: bg }]}>
                <Icon size={36} color={color} strokeWidth={1.5} />
              </View>
              <Text style={styles.actionLabel}>{label}</Text>
            </GlassCard>
          ))}
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* Voice activation button */}
      <View style={styles.voiceSection}>
        <TouchableOpacity
          onPress={() => router.push('/(main)/assistant')}
          style={styles.voiceButton}
        >
          <Mic size={32} color="#fff" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.voiceHint}>Tap to speak</Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${Colors.primary}20`,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeText: { fontSize: FontSize.sm, color: Colors.mutedForeground },
  appTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, color: Colors.foreground },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  statusCard: { marginBottom: Spacing.md },
  statusTitle: { fontSize: FontSize['2xl'], fontWeight: FontWeight.semibold, color: Colors.foreground, marginBottom: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: FontSize.base },
  cameraCard: { marginBottom: Spacing.md, padding: Spacing.md },
  cameraPreview: {
    height: 200,
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    borderColor: `${Colors.primary}20`,
    backgroundColor: `${Colors.primary}08`,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  cameraCenter: { alignItems: 'center' },
  cameraText: { fontSize: FontSize.lg, color: Colors.mutedForeground, marginTop: 8 },
  detectionBadge: {
    position: 'absolute',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  badgeText: { color: '#fff', fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  liveIndicator: { position: 'absolute', top: 12, right: 12 },
  liveDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.success },
  startDetectionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: `${Colors.primary}10`,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    borderRadius: Radius['2xl'],
    paddingVertical: Spacing.md,
  },
  startDetectionText: { fontSize: FontSize.base, fontWeight: FontWeight.medium, color: Colors.primary },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  actionCard: {
    width: '47%',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  actionIconBg: {
    width: 72,
    height: 72,
    borderRadius: Radius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: { fontSize: FontSize.base, fontWeight: FontWeight.medium, color: Colors.foreground },
  voiceSection: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  voiceButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  voiceHint: { fontSize: FontSize.sm, color: Colors.mutedForeground, marginTop: 8 },
})
