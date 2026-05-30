import React, { useState, useRef, useCallback, useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as ImageManipulator from 'expo-image-manipulator'
import { Volume2, ZapOff } from 'lucide-react-native'
import { GlassCard } from '@/components/ui/GlassCard'
import { NeonButton } from '@/components/ui/NeonButton'
import { useAppStore, useSettingsStore } from '@/stores'
import { visionApi } from '@/services/api.service'
import { speechQueue } from '@/services/speechQueue.service'
import { DetectionPriorityService } from '@/services/detectionPriority.service'
import { SentenceFormatterService } from '@/services/sentenceFormatter.service'
import * as Haptics from 'expo-haptics'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'
import type { DetectionResult } from '@drishti/types'

const { width, height } = Dimensions.get('window')

export default function LiveDetectionScreen() {
  const [permission, requestPermission] = useCameraPermissions()
  const [isDetecting, setIsDetecting] = useState(false)
  const [lastResult, setLastResult] = useState<DetectionResult | null>(null)
  const cameraRef = useRef<CameraView>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isProcessingFrame = useRef(false)

  const { sessionId } = useAppStore()
  const { settings, voice } = useSettingsStore()

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopDetection()
    }
  }, [])

  const captureAndDetect = useCallback(async () => {
    if (!cameraRef.current || !sessionId) return
    if (isProcessingFrame.current) return // Prevent concurrent capture requests

    isProcessingFrame.current = true
    try {
      // Capture frame
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.3,   // Low quality = smaller payload = faster
        base64: false,
        skipProcessing: true,
        shutterSound: false, // Prevent native shutter sound
      })

      if (!photo?.uri) return

      // Compress to max 640px width to reduce payload size for low-end Android
      const compressed = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: 640 } }],
        { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      )

      if (!compressed.base64) return

      // Call backend
      const result = await visionApi.detect(sessionId, compressed.base64)
      setLastResult(result)

      // Priority and Queueing
      const priority = DetectionPriorityService.getPriorityLevel(result)
      const spokenText = SentenceFormatterService.formatNaturalSentence(
        result.guidanceText,
        result.detections,
        priority
      )

      // Voice guidance for hazards
      if (spokenText) {
        speechQueue.speak(spokenText, priority, {
          language: voice.language,
          speed: voice.speed,
          pitch: voice.pitch,
          volume: voice.volume,
        })

        if (settings.hapticFeedback && result.hazardLevel === 'CRITICAL') {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        }
      }
    } catch (err) {
      console.warn('[Detection] Frame capture error:', err)
    } finally {
      isProcessingFrame.current = false
    }
  }, [sessionId, voice, settings])

  const startDetection = () => {
    setIsDetecting(true)
    captureAndDetect() // immediate first capture
    intervalRef.current = setInterval(captureAndDetect, settings.frameIntervalMs)
  }

  const stopDetection = () => {
    setIsDetecting(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    speechQueue.stop()
  }

  if (!permission) return <View style={styles.container} />

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionMsg}>
          <Text style={styles.permText}>Camera permission is required for detection.</Text>
          <NeonButton onPress={requestPermission} style={{ marginTop: 16 }}>
            Grant Camera Access
          </NeonButton>
        </View>
      </SafeAreaView>
    )
  }

  const hazardColor =
    lastResult?.hazardLevel === 'CRITICAL' ? Colors.destructive :
    lastResult?.hazardLevel === 'HIGH' ? '#F59E0B' :
    Colors.success

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Camera Container */}
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        />
        
        {/* Status overlay */}
        <View style={[StyleSheet.absoluteFillObject, styles.overlay]}>
          <View style={styles.topBar}>
            <View style={[styles.statusPill, { borderColor: `${isDetecting ? Colors.success : Colors.muted}40` }]}>
              <View style={[styles.statusDot, { backgroundColor: isDetecting ? Colors.success : Colors.muted }]} />
              <Text style={[styles.statusText, { color: isDetecting ? Colors.success : Colors.mutedForeground }]}>
                {isDetecting ? 'AI Scanning' : 'Paused'}
              </Text>
            </View>
          </View>

          {/* Detection labels overlay */}
          {lastResult?.detections.map((det, i) => (
            <View
              key={`${det.label}-${i}`}
              style={[
                styles.detectionLabel,
                {
                  top: 80 + i * 50,
                  left: 20 + (i % 2) * (width / 2),
                  backgroundColor: det.hazard ? Colors.destructive : Colors.primary,
                },
              ]}
            >
              <Text style={styles.detectionLabelText}>
                {det.label} {Math.round(det.confidence * 100)}%
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bottom panel */}
      <View style={styles.bottomPanel}>
        {/* Guidance text */}
        {lastResult?.guidanceText && (
          <GlassCard glow style={styles.guidanceCard}>
            <View style={styles.guidanceRow}>
              <Volume2 size={24} color={Colors.primary} />
              <View style={styles.guidanceText}>
                <Text style={styles.guidanceLabel}>Voice Guidance</Text>
                <Text style={styles.guidanceContent}>{lastResult.guidanceText}</Text>
              </View>
            </View>
          </GlassCard>
        )}

        {/* Stats */}
        {lastResult && (
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Colors.primary }]}>
                {lastResult.detections.length}
              </Text>
              <Text style={styles.statLabel}>Objects</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: hazardColor }]}>
                {lastResult.hazardLevel}
              </Text>
              <Text style={styles.statLabel}>Risk Level</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{lastResult.processingMs}ms</Text>
              <Text style={styles.statLabel}>Latency</Text>
            </View>
          </View>
        )}

        {/* Start/Stop button */}
        <NeonButton
          onPress={isDetecting ? stopDetection : startDetection}
          variant={isDetecting ? 'ghost' : 'primary'}
          size="lg"
          style={{ width: '100%' }}
        >
          {isDetecting ? (
            <>
              <ZapOff size={20} color={Colors.primary} />
              {' Stop Detection'}
            </>
          ) : '▶  Start Detection'}
        </NeonButton>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  cameraContainer: { flex: 1, position: 'relative' },
  camera: { flex: 1 },
  overlay: { flex: 1, position: 'absolute' },
  topBar: { padding: Spacing.md, alignItems: 'center' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(17, 24, 39, 0.7)',
    borderWidth: 1,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  detectionLabel: {
    position: 'absolute',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  detectionLabelText: { color: '#fff', fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  bottomPanel: {
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  guidanceCard: { padding: Spacing.md },
  guidanceRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  guidanceText: { flex: 1 },
  guidanceLabel: { fontSize: FontSize.sm, color: Colors.mutedForeground, marginBottom: 4 },
  guidanceContent: { fontSize: FontSize.lg, color: Colors.foreground, lineHeight: 26 },
  stats: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center', gap: 4 },
  statValue: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold, color: Colors.foreground },
  statLabel: { fontSize: FontSize.xs, color: Colors.mutedForeground },
  permissionMsg: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  permText: { fontSize: FontSize.lg, color: Colors.mutedForeground, textAlign: 'center' },
})
