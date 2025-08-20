// app/_layout.tsx
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { AuthProvider, useAuth } from "../hooks/useAuth";

function Gate() {
  const { user, ready } = useAuth();
  const segments = useSegments();         // e.g., ["(auth)","sign-in"] or ["(tabs)","home"]
  const router = useRouter();
  const inAuth = segments[0] === "(auth)";

  useEffect(() => {
    if (!ready) return;                   // wait until we know auth state
    if (!user && !inAuth) router.replace("/(auth)/sign-in");   // lock down tabs
    if (user && inAuth) router.replace("/(tabs)/home");        // bounce out of auth when logged in
  }, [ready, user, inAuth]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
