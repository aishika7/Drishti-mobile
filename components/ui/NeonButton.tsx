import React from 'react'
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Colors, Radius, FontSize, FontWeight } from '@/constants/theme'

interface NeonButtonProps {
  onPress?: () => void
  children: React.ReactNode
  variant?: 'primary' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  style?: ViewStyle
  textStyle?: TextStyle
}

export function NeonButton({
  onPress,
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
}: NeonButtonProps) {
  const buttonStyle = [
    styles.base,
    styles[`size_${size}`],
    styles[`variant_${variant}`],
    (disabled || loading) && styles.disabled,
    style,
  ]

  const labelStyle = [
    styles.label,
    styles[`label_${size}`],
    styles[`label_${variant}`],
    textStyle,
  ]

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={buttonStyle}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? Colors.primaryForeground : Colors.primary}
          size="small"
        />
      ) : (
        <Text style={labelStyle}>{children}</Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  // Sizes
  size_sm: { paddingHorizontal: 16, paddingVertical: 10, minHeight: 40 },
  size_md: { paddingHorizontal: 24, paddingVertical: 14, minHeight: 52 },
  size_lg: { paddingHorizontal: 32, paddingVertical: 18, minHeight: 64 },
  // Variants
  variant_primary: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  variant_ghost: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  variant_destructive: {
    backgroundColor: Colors.destructive,
    shadowColor: Colors.destructive,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  disabled: { opacity: 0.5 },
  // Labels
  label: { fontWeight: FontWeight.semibold },
  label_sm: { fontSize: FontSize.sm },
  label_md: { fontSize: FontSize.base },
  label_lg: { fontSize: FontSize.lg },
  label_primary: { color: Colors.primaryForeground },
  label_ghost: { color: Colors.primary },
  label_destructive: { color: Colors.destructiveForeground },
})
