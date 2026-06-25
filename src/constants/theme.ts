/**
 * FormFit Design System - "Kinetic Precision"
 * Generated from Stitch MCP design tokens.
 *
 * Dark, minimalist theme with vibrant green accents.
 * Optimized for low-light gym environments.
 */

import { Platform } from 'react-native';

// ── Colors ──────────────────────────────────────────────────────────────────
export const Colors = {
  // Primary Palette
  primary: '#00E676',
  primaryLight: '#75FF9E',
  primaryDim: '#00E475',
  primaryContainer: '#00E676',
  onPrimary: '#003918',
  onPrimaryContainer: '#00612E',

  // Surface / Background
  background: '#0A0A0A',
  surface: '#121317',
  surfaceDim: '#121317',
  surfaceBright: '#38393D',
  surfaceContainer: '#1E1F23',
  surfaceContainerHigh: '#292A2E',
  surfaceContainerHighest: '#343539',
  surfaceContainerLow: '#1A1B1F',
  surfaceContainerLowest: '#0D0E12',

  // Card Surfaces
  card: '#1A1A1A',
  cardBorder: '#2A2A2A',
  cardElevated: '#1E1F23',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#E3E2E7',
  textTertiary: '#8E8E93',
  textMuted: '#BACBB9',

  // Semantic
  success: '#00E676',
  error: '#FF5252',
  errorSoft: '#FFB4AB',
  errorContainer: '#93000A',
  warning: '#FFBA79',
  onError: '#690005',

  // Outline / Borders
  outline: '#859585',
  outlineVariant: '#3B4A3D',

  // Secondary
  secondary: '#C8C6C5',
  secondaryContainer: '#474746',
  onSecondary: '#313030',

  // Form Analysis Specific
  skeletonCorrect: '#00E676',
  skeletonIncorrect: '#FF5252',
  jointNode: '#00E676',

  // Overlay
  overlayDark: 'rgba(10, 10, 10, 0.7)',
  liveBadgeBg: 'rgba(0, 230, 118, 0.15)',
} as const;

// ── Typography ──────────────────────────────────────────────────────────────
export const Typography = {
  headlineLg: {
    fontFamily: 'Sora_700Bold',
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.64,
    color: Colors.textPrimary,
  },
  headlineMd: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 24,
    lineHeight: 32,
    color: Colors.textPrimary,
  },
  headlineSm: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
    color: Colors.textPrimary,
  },
  bodyLg: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textSecondary,
  },
  bodyMd: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  bodySm: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: Colors.textTertiary,
  },
  labelMd: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
    color: Colors.textTertiary,
  },
  labelSm: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
    color: Colors.textTertiary,
  },
  counterLg: {
    fontFamily: 'Sora_700Bold',
    fontSize: 64,
    lineHeight: 72,
    letterSpacing: -1.28,
    color: Colors.primary,
  },
  counterMd: {
    fontFamily: 'Sora_700Bold',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.56,
    color: Colors.textPrimary,
  },
} as const;

// ── Spacing ─────────────────────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  containerPadding: 24,
  gutter: 16,
} as const;

// ── Radius ──────────────────────────────────────────────────────────────────
export const Radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

// ── Platform-specific ───────────────────────────────────────────────────────
export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
