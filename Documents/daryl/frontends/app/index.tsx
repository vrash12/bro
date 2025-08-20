// app/index.tsx
import { Redirect } from "expo-router";
import { useAuth } from "../hooks/useAuth";

export default function Index() {
  const { user, ready } = useAuth();
  if (!ready) return null;
  return user ? <Redirect href="/(tabs)/home" /> : <Redirect href="/(auth)/sign-in" />;
}
