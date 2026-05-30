import React, { useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native'
import { router } from 'expo-router'
import { Eye } from 'lucide-react-native'
import { Colors, FontSize, FontWeight } from '@/constants/theme'

const { width } = Dimensions.get('window')

export default function SplashScreen() {
  const scaleAnim = useRef(new Animated.Value(0.5)).current
  const opacityAnim = useRef(new Animated.Value(0)).current
  const textOpacityAnim = useRef(new Animated.Value(0)).current
  const glowAnim = useRef(new Animated.Value(0.3)).current

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        damping: 15,
        stiffness: 120,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Text fade-in after icon appears
      Animated.timing(textOpacityAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start()

      // Glow pulse loop
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 0.7, duration: 1500, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
        ])
      ).start()
    })

    // Navigate after 3 seconds
    const timer = setTimeout(() => {
      router.replace('/(onboarding)/onboarding')
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={styles.container}>
      {/* Background gradient dots */}
      <View style={styles.bgGlow1} />
      <View style={styles.bgGlow2} />

      <Animated.View
        style={[
          styles.iconWrapper,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.iconGlowRing,
            { opacity: glowAnim },
          ]}
        />
        <View style={styles.iconContainer}>
          <Eye size={96} color={Colors.primary} strokeWidth={1.5} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.textContainer, { opacity: textOpacityAnim }]}>
        <Text style={styles.title}>Drishti AI</Text>
        <Text style={styles.subtitle}>AI Powered Accessibility</Text>
      </Animated.View>

      <Animated.View style={[styles.dotsContainer, { opacity: textOpacityAnim }]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.dot} />
        ))}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgGlow1: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.06)',
  },
  bgGlow2: {
    position: 'absolute',
    bottom: '20%',
    right: '10%',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(16, 185, 129, 0.04)',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
  },
  iconGlowRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize['5xl'],
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    letterSpacing: -1,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: FontSize.xl,
    color: Colors.mutedForeground,
    letterSpacing: 1,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    opacity: 0.6,
  },
})
