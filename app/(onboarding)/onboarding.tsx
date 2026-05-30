import React, { useState, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native'
import { router } from 'expo-router'
import { Eye, Navigation, Mic } from 'lucide-react-native'
import { NeonButton } from '@/components/ui/NeonButton'
import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme'

const { width } = Dimensions.get('window')

const slides = [
  {
    Icon: Eye,
    title: 'Drishti AI',
    subtitle: 'Real-time object understanding for visually impaired users.',
    color: Colors.primary,
  },
  {
    Icon: Navigation,
    title: 'Context Aware Guidance',
    subtitle: 'Navigate safely with intelligent spatial awareness and voice guidance.',
    color: Colors.success,
  },
  {
    Icon: Mic,
    title: 'Voice Powered',
    subtitle: 'Ask questions and receive instant AI-powered responses about your surroundings.',
    color: Colors.primary,
  },
]

export default function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const fadeAnim = useRef(new Animated.Value(1)).current
  const scaleAnim = useRef(new Animated.Value(1)).current

  const transitionTo = (index: number) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setCurrentSlide(index)
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, damping: 15 }),
      ]).start()
    })
  }

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      transitionTo(currentSlide + 1)
    } else {
      router.push('/(onboarding)/permissions')
    }
  }

  const slide = slides[currentSlide]
  const { Icon } = slide

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.View
          style={[styles.iconSection, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}
        >
          <View style={[styles.iconRing, { borderColor: `${slide.color}30` }]}>
            <View style={[styles.iconBg, { backgroundColor: `${slide.color}20` }]}>
              <Icon size={96} color={slide.color} strokeWidth={1.5} />
            </View>
          </View>

          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.subtitle}>{slide.subtitle}</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        {/* Dots indicator */}
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => transitionTo(i)}>
              <Animated.View
                style={[
                  styles.dot,
                  i === currentSlide && styles.dotActive,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        <NeonButton onPress={handleNext} size="lg" style={styles.button}>
          {currentSlide < slides.length - 1 ? 'Next' : 'Get Started'}
        </NeonButton>

        {currentSlide > 0 && (
          <TouchableOpacity
            onPress={() => transitionTo(currentSlide - 1)}
            style={styles.backButton}
          >
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 48,
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconSection: { alignItems: 'center', paddingHorizontal: Spacing.lg },
  iconRing: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
  },
  iconBg: {
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: FontSize.xl,
    color: Colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 32,
    maxWidth: 320,
  },
  footer: { gap: Spacing.md },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.muted,
  },
  dotActive: {
    width: 32,
    backgroundColor: Colors.primary,
  },
  button: { width: '100%' },
  backButton: { alignItems: 'center', paddingVertical: 8 },
  backText: { color: Colors.mutedForeground, fontSize: FontSize.base },
})
