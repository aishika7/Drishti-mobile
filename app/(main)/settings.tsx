import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Volume2, Globe, Moon, Gauge, Phone, ChevronRight, Info, Contrast } from 'lucide-react-native'
import Slider from '@react-native-community/slider'
import { GlassCard } from '@/components/ui/GlassCard'
import { useSettingsStore, useAppStore } from '@/stores'
import { settingsApi } from '@/services/api.service'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'

export default function SettingsScreen() {
  const { settings, voice, updateSettings, updateVoice } = useSettingsStore()
  const { userId } = useAppStore()

  const syncToServer = (
    updates: { settings?: Parameters<typeof updateSettings>[0]; voicePreference?: Parameters<typeof updateVoice>[0] }
  ) => {
    if (!userId) return
    // Fire-and-forget sync to server
    void settingsApi.update(userId, updates).catch((err) =>
      console.warn('[Settings] Failed to sync to server:', err)
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Voice & Audio */}
        <Text style={styles.sectionLabel}>VOICE & AUDIO</Text>
        <GlassCard style={styles.card}>
          <View style={styles.sliderRow}>
            <View style={styles.sliderInfo}>
              <View style={[styles.settingIcon, { backgroundColor: `${Colors.primary}20` }]}>
                <Volume2 size={20} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Voice Speed</Text>
                <Text style={styles.settingValue}>{voice.speed.toFixed(1)}x</Text>
              </View>
            </View>
            <Slider
              style={styles.slider}
              value={voice.speed}
              minimumValue={0.5}
              maximumValue={2.0}
              step={0.1}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.muted}
              thumbTintColor={Colors.primary}
              onValueChange={(v) => updateVoice({ speed: parseFloat(v.toFixed(1)) })}
              onSlidingComplete={(v) => syncToServer({ voicePreference: { speed: parseFloat(v.toFixed(1)) } })}
            />
          </View>

          <View style={[styles.sliderRow, { marginTop: Spacing.md }]}>
            <View style={styles.sliderInfo}>
              <View style={[styles.settingIcon, { backgroundColor: `${Colors.primary}20` }]}>
                <Volume2 size={20} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Volume</Text>
                <Text style={styles.settingValue}>{Math.round(voice.volume * 100)}%</Text>
              </View>
            </View>
            <Slider
              style={styles.slider}
              value={voice.volume}
              minimumValue={0}
              maximumValue={1}
              step={0.05}
              minimumTrackTintColor={Colors.primary}
              maximumTrackTintColor={Colors.muted}
              thumbTintColor={Colors.primary}
              onValueChange={(v) => updateVoice({ volume: parseFloat(v.toFixed(2)) })}
              onSlidingComplete={(v) => syncToServer({ voicePreference: { volume: parseFloat(v.toFixed(2)) } })}
            />
          </View>
        </GlassCard>

        {/* Detection */}
        <Text style={styles.sectionLabel}>DETECTION</Text>
        <GlassCard style={styles.card}>
          <View style={styles.sliderRow}>
            <View style={styles.sliderInfo}>
              <View style={[styles.settingIcon, { backgroundColor: `${Colors.success}20` }]}>
                <Gauge size={20} color={Colors.success} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Sensitivity</Text>
                <Text style={styles.settingValue}>{settings.detectionSensitivity}%</Text>
              </View>
            </View>
            <Slider
              style={styles.slider}
              value={settings.detectionSensitivity}
              minimumValue={0}
              maximumValue={100}
              step={5}
              minimumTrackTintColor={Colors.success}
              maximumTrackTintColor={Colors.muted}
              thumbTintColor={Colors.success}
              onValueChange={(v) => updateSettings({ detectionSensitivity: Math.round(v) })}
              onSlidingComplete={(v) => syncToServer({ settings: { detectionSensitivity: Math.round(v) } })}
            />
          </View>
        </GlassCard>

        {/* Appearance */}
        <Text style={styles.sectionLabel}>APPEARANCE</Text>
        <GlassCard style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={[styles.settingIcon, { backgroundColor: `${Colors.primary}20` }]}>
              <Moon size={20} color={Colors.primary} />
            </View>
            <View style={styles.toggleInfo}>
              <Text style={styles.settingTitle}>Dark Mode</Text>
              <Text style={styles.settingSubtitle}>Optimized for accessibility</Text>
            </View>
            <Switch
              value={settings.darkMode}
              onValueChange={(v) => {
                updateSettings({ darkMode: v })
                syncToServer({ settings: { darkMode: v } })
              }}
              trackColor={{ false: Colors.muted, true: Colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { marginTop: Spacing.md }]}>
            <View style={[styles.settingIcon, { backgroundColor: `${Colors.primary}20` }]}>
              <Contrast size={20} color={Colors.primary} />
            </View>
            <View style={styles.toggleInfo}>
              <Text style={styles.settingTitle}>High Contrast</Text>
              <Text style={styles.settingSubtitle}>Enhanced visibility</Text>
            </View>
            <Switch
              value={settings.highContrastMode}
              onValueChange={(v) => {
                updateSettings({ highContrastMode: v })
                syncToServer({ settings: { highContrastMode: v } })
              }}
              trackColor={{ false: Colors.muted, true: Colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </GlassCard>

        {/* Preferences */}
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <GlassCard style={styles.card}>
          <TouchableOpacity style={styles.navRow}>
            <View style={[styles.settingIcon, { backgroundColor: `${Colors.primary}20` }]}>
              <Globe size={20} color={Colors.primary} />
            </View>
            <View style={styles.navInfo}>
              <Text style={styles.settingTitle}>Language</Text>
              <Text style={styles.settingSubtitle}>{settings.language}</Text>
            </View>
            <ChevronRight size={20} color={Colors.mutedForeground} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.navRow}>
            <View style={[styles.settingIcon, { backgroundColor: `${Colors.destructive}20` }]}>
              <Phone size={20} color={Colors.destructive} />
            </View>
            <View style={styles.navInfo}>
              <Text style={styles.settingTitle}>Emergency Contacts</Text>
              <Text style={styles.settingSubtitle}>Manage SOS contacts</Text>
            </View>
            <ChevronRight size={20} color={Colors.mutedForeground} />
          </TouchableOpacity>
        </GlassCard>

        {/* About */}
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <GlassCard style={styles.card}>
          <TouchableOpacity style={styles.navRow}>
            <View style={[styles.settingIcon, { backgroundColor: `${Colors.muted}40` }]}>
              <Info size={20} color={Colors.mutedForeground} />
            </View>
            <View style={styles.navInfo}>
              <Text style={styles.settingTitle}>About Drishti AI</Text>
              <Text style={styles.settingSubtitle}>Version 1.0.0</Text>
            </View>
            <ChevronRight size={20} color={Colors.mutedForeground} />
          </TouchableOpacity>
        </GlassCard>

        <View style={{ height: Spacing['2xl'] }} />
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
    borderBottomColor: Colors.border,
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.semibold, color: Colors.foreground },
  scroll: { flex: 1, padding: Spacing.lg },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.mutedForeground,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
  },
  card: { marginBottom: 0 },
  sliderRow: {},
  sliderInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: 8 },
  slider: { width: '100%', height: 40 },
  settingIcon: {
    width: 40, height: 40, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
  },
  settingTitle: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.foreground },
  settingValue: { fontSize: FontSize.sm, color: Colors.mutedForeground, marginTop: 2 },
  settingSubtitle: { fontSize: FontSize.sm, color: Colors.mutedForeground, marginTop: 2 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  toggleInfo: { flex: 1 },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  navInfo: { flex: 1 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
})
