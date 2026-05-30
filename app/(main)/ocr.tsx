import React, { useState, useRef } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as ImageManipulator from 'expo-image-manipulator'
import { Camera, Volume2, Copy, Check, RotateCcw } from 'lucide-react-native'
import { GlassCard } from '@/components/ui/GlassCard'
import { NeonButton } from '@/components/ui/NeonButton'
import { useAppStore, useSettingsStore } from '@/stores'
import { ocrApi } from '@/services/api.service'
import * as Speech from 'expo-speech'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'
import type { OCRResult } from '@drishti/types'

export default function OCRReaderScreen() {
  const insets = useSafeAreaInsets()
  const [permission, requestPermission] = useCameraPermissions()
  const [isScanning, setIsScanning] = useState(false)
  const [copied, setCopied] = useState(false)
  const [result, setResult] = useState<OCRResult | null>(null)
  const cameraRef = useRef<CameraView>(null)
  const isProcessingFrame = useRef(false)
  const [isSpeaking, setIsSpeaking] = useState(false)

  const { sessionId } = useAppStore()
  const { voice } = useSettingsStore()

  const captureAndOCR = async () => {
    if (!cameraRef.current || !sessionId) return
    if (isProcessingFrame.current) return // Prevent concurrent capture requests
    
    isProcessingFrame.current = true
    setIsScanning(true)
    setResult(null)

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: false,
        skipProcessing: true,
        shutterSound: false,
      })

      if (!photo?.uri) return

      // Higher resolution for OCR than detection (need text clarity)
      const compressed = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      )

      if (!compressed.base64) return

      const ocrResult = await ocrApi.read(sessionId, compressed.base64, 'SCENE_TEXT')
      setResult(ocrResult)
    } catch (err) {
      console.warn('[OCR] Error:', err)
      setResult({
        text: 'OCR service unavailable. Please check your connection.',
        confidence: 0,
        language: 'en',
        wordCount: 0,
        processingMs: 0,
        serviceError: true,
      })
    } finally {
      setIsScanning(false)
      isProcessingFrame.current = false
    }
  }

  const handleReadAloud = () => {
    if (!result?.text) return

    if (isSpeaking) {
      Speech.stop()
      setIsSpeaking(false)
    } else {
      setIsSpeaking(true)
      Speech.speak(result.text, {
        language: voice.language,
        rate: voice.speed,
        pitch: voice.pitch,
        volume: voice.volume,
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
      })
    }
  }

  const handleCopy = async () => {
    if (result?.text) {
      await Clipboard.setStringAsync(result.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!permission?.granted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.center}>
          <Text style={styles.permText}>Camera permission required for text reading.</Text>
          <NeonButton onPress={requestPermission} style={{ marginTop: 16 }}>
            Grant Camera Access
          </NeonButton>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Text Reader</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Camera viewfinder */}
        <GlassCard style={styles.viewfinderCard}>
          <View style={styles.viewfinder}>
            <CameraView ref={cameraRef} style={styles.camera} facing="back" />
            {/* Scan line overlay */}
            <View style={styles.scanOverlay}>
              <View style={styles.scanLine} />
              <View style={styles.scanCornerTL} />
              <View style={styles.scanCornerTR} />
              <View style={styles.scanCornerBL} />
              <View style={styles.scanCornerBR} />
            </View>
          </View>
          <Text style={styles.viewfinderHint}>
            {isScanning ? 'Scanning text...' : 'Point camera at text, then tap Scan'}
          </Text>
        </GlassCard>

        {/* Result */}
        {result && (
          <GlassCard glow style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Extracted Text</Text>
              <View style={styles.resultActions}>
                <TouchableOpacity onPress={handleCopy} style={styles.actionBtn}>
                  {copied ? <Check size={20} color={Colors.success} /> : <Copy size={20} color={Colors.primary} />}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.textBox}>
              <Text style={styles.extractedText}>{result.text || '(No text detected)'}</Text>
            </View>

            {result.wordCount > 0 && (
              <View style={styles.meta}>
                <Text style={styles.metaText}>{result.wordCount} words</Text>
                <Text style={styles.metaText}>·</Text>
                <Text style={styles.metaText}>{Math.round(result.confidence * 100)}% confidence</Text>
                <Text style={styles.metaText}>·</Text>
                <Text style={styles.metaText}>{result.processingMs}ms</Text>
              </View>
            )}
          </GlassCard>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* Action buttons */}
      <View style={styles.actions}>
        <NeonButton
          onPress={captureAndOCR}
          loading={isScanning}
          size="lg"
          style={styles.scanBtn}
        >
          <Camera size={20} color="#fff" />
          {'  Scan Text'}
        </NeonButton>

        {result?.text && result.wordCount > 0 && (
          <View style={styles.secondaryActions}>
            <NeonButton
              onPress={handleReadAloud}
              variant={isSpeaking ? 'ghost' : 'primary'}
              size="md"
              style={{ flex: 1 }}
            >
              <Volume2 size={18} color={isSpeaking ? Colors.primary : '#fff'} />
              {isSpeaking ? '  Stop' : '  Read Aloud'}
            </NeonButton>

            <NeonButton
              onPress={captureAndOCR}
              variant="ghost"
              size="md"
              style={{ flex: 1 }}
            >
              <RotateCcw size={18} color={Colors.primary} />
              {'  Rescan'}
            </NeonButton>
          </View>
        )}
      </View>
    </View>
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
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, color: Colors.foreground },
  scroll: { flex: 1, padding: Spacing.lg },
  viewfinderCard: { marginBottom: Spacing.md, padding: Spacing.md },
  viewfinder: { height: 240, borderRadius: Radius['2xl'], overflow: 'hidden', position: 'relative' },
  camera: { ...StyleSheet.absoluteFillObject },
  scanOverlay: { ...StyleSheet.absoluteFillObject },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 16,
    right: 16,
    height: 2,
    backgroundColor: `${Colors.primary}80`,
    borderRadius: 1,
  },
  scanCornerTL: {
    position: 'absolute', top: 8, left: 8, width: 24, height: 24,
    borderTopWidth: 3, borderLeftWidth: 3, borderColor: Colors.primary, borderRadius: 2,
  },
  scanCornerTR: {
    position: 'absolute', top: 8, right: 8, width: 24, height: 24,
    borderTopWidth: 3, borderRightWidth: 3, borderColor: Colors.primary, borderRadius: 2,
  },
  scanCornerBL: {
    position: 'absolute', bottom: 8, left: 8, width: 24, height: 24,
    borderBottomWidth: 3, borderLeftWidth: 3, borderColor: Colors.primary, borderRadius: 2,
  },
  scanCornerBR: {
    position: 'absolute', bottom: 8, right: 8, width: 24, height: 24,
    borderBottomWidth: 3, borderRightWidth: 3, borderColor: Colors.primary, borderRadius: 2,
  },
  viewfinderHint: { marginTop: Spacing.md, textAlign: 'center', color: Colors.mutedForeground, fontSize: FontSize.base },
  resultCard: { marginBottom: Spacing.md },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  resultTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.foreground },
  resultActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 40, height: 40,
    backgroundColor: `${Colors.primary}15`,
    borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
  },
  textBox: {
    backgroundColor: `${Colors.background}80`,
    borderRadius: Radius['2xl'],
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  extractedText: { fontSize: FontSize.base, color: Colors.foreground, lineHeight: 26 },
  meta: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  metaText: { fontSize: FontSize.xs, color: Colors.mutedForeground },
  actions: { padding: Spacing.lg, gap: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
  scanBtn: { width: '100%' },
  secondaryActions: { flexDirection: 'row', gap: Spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  permText: { fontSize: FontSize.lg, color: Colors.mutedForeground, textAlign: 'center' },
})
