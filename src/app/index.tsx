/**
 * This file exists only as a redirect to the (tabs) route.
 * The actual home screen is at /app/(tabs)/index.tsx
 */
import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/(tabs)" />;
}
