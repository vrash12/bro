// app/(auth)/sign-in.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, Image } from "react-native";
import { Link, useRouter } from "expo-router";
import { useAuth } from "../../hooks/useAuth";

export default function SignIn() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    try {
      setBusy(true);
      await signIn(username.trim(), password); // Sign in and store the token
      router.replace("/(tabs)/home"); // Redirect to home
    } catch (e: any) {
      Alert.alert("Sign In failed", e?.response?.data?.error || "Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 24, alignItems: "center" }}>
      <Image source={require("../../assets/images/icon.png")} style={{ width: 74, height: 74, marginTop: 48, marginBottom: 8 }} />
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 24 }}>FitQuest</Text>

      <View style={{ width: "100%", gap: 14 }}>
        <Text style={{ fontSize: 12, fontWeight: "700" }}>USERNAME</Text>
        <TextInput
          placeholder="Enter Username"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
          style={{
            backgroundColor: "#cbb7ae", padding: 14, borderRadius: 24,
          }}
        />
        <Text style={{ fontSize: 12, fontWeight: "700", marginTop: 6 }}>PASSWORD</Text>
        <TextInput
          placeholder="Enter Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={{
            backgroundColor: "#cbb7ae", padding: 14, borderRadius: 24,
          }}
        />

        <TouchableOpacity onPress={onSubmit} disabled={busy}
          style={{ backgroundColor: "#4b2e2b", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 10 }}>
          <Text style={{ color: "#fff", fontWeight: "800" }}>{busy ? "Signing In..." : "Sign In"}</Text>
        </TouchableOpacity>

        <Text style={{ textAlign: "center", marginTop: 12 }}>
          Don’t have an account? <Link href="/(auth)/sign-up">Sign Up</Link>
        </Text>
      </View>
    </View>
  );
}
