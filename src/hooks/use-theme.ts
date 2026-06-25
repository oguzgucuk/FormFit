/**
 * useTheme — returns the app's single design-system colour palette.
 *
 * FormFit uses a single dark theme (black + neon green).
 * The old light/dark branching from the Expo template has been removed;
 * that was causing "Property 'light' does not exist on type Colors" TS errors.
 */

import { Colors } from '@/constants/theme';

export function useTheme() {
  return Colors;
}
