/**
 * Drishti AI Design System — React Native Theme Constants
 * Mirrors the web theme.css design tokens for consistency across platforms.
 */

export const Colors = {
  background: '#0B1120',
  foreground: '#F9FAFB',

  card: '#111827',
  cardForeground: '#F9FAFB',

  primary: '#3B82F6',
  primaryForeground: '#F9FAFB',

  secondary: '#1F2937',
  secondaryForeground: '#F9FAFB',

  muted: '#374151',
  mutedForeground: '#9CA3AF',

  accent: '#3B82F6',
  accentForeground: '#F9FAFB',

  destructive: '#F97316',
  destructiveForeground: '#F9FAFB',

  success: '#10B981',
  successForeground: '#F9FAFB',

  border: 'rgba(59, 130, 246, 0.15)',
  input: 'rgba(59, 130, 246, 0.1)',

  // Glow values for shadow effects
  glowPrimary: 'rgba(59, 130, 246, 0.4)',
  glowSuccess: 'rgba(16, 185, 129, 0.4)',
  glowAlert: 'rgba(249, 115, 22, 0.4)',
} as const

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
} as const

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
} as const

export const FontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
} as const

export const FontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
}
