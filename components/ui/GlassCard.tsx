import React from 'react'
import { TouchableOpacity, View, StyleSheet } from 'react-native'
import { Colors, Radius } from '@/constants/theme'

interface GlassCardProps {
  children: React.ReactNode
  style?: object
  glow?: boolean
  onPress?: () => void
}

/**
 * GlassCard — React Native port of the web GlassCard component.
 * Uses elevation + border for the glassmorphism effect (RN doesn't support backdrop-filter).
 * The `glow` prop adds a blue shadow to highlight important cards.
 */
export function GlassCard({ children, style, glow = false, onPress }: GlassCardProps) {
  const cardStyle = [
    styles.card,
    glow && styles.glow,
    style,
  ]

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={cardStyle}
      >
        {children}
      </TouchableOpacity>
    )
  }

  return <View style={cardStyle}>{children}</View>
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    borderRadius: Radius['3xl'],
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  glow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
})
