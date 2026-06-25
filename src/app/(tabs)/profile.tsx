import { Redirect } from 'expo-router';

// Profile tab is removed. Redirect anyone who lands here to stats.
export default function ProfileScreen() {
  return <Redirect href="/(tabs)/stats" />;
}
