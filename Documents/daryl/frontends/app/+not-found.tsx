// app/+not-found.tsx
import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 8 }}>Oops!</Text>
      <Text style={{ marginBottom: 16 }}>This screen doesn’t exist.</Text>
      <Link href="/(tabs)/home">Go to Home</Link>
    </View>
  );
}
