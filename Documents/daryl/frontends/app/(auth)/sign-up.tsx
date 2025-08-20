// app/(auth)/sign-up.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../hooks/useAuth";

export default function SignUp() {
  const { signUp } = useAuth();
  const router = useRouter();

  const [first_name, setFirst] = useState("");
  const [last_name, setLast] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (password !== confirm) return Alert.alert("Passwords don’t match");
    try {
      setBusy(true);
      await signUp({ first_name, last_name, username: username.trim(), email: email.trim(), phone, password });
      router.replace("/(tabs)/home");
    } catch (e: any) {
      Alert.alert("Sign Up failed", e?.response?.data?.error || "Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#fff" }} contentContainerStyle={{ padding: 24 }}>
      <Text style={{ fontSize: 22, fontWeight: "800", marginBottom: 16 }}>Create your account</Text>

      <View style={{ gap: 12 }}>
        <TextInput placeholder="First Name" value={first_name} onChangeText={setFirst} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />
        <TextInput placeholder="Last Name" value={last_name} onChangeText={setLast} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />
        <TextInput placeholder="Username" autoCapitalize="none" value={username} onChangeText={setUsername} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />
        <TextInput placeholder="Phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />
        <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />
        <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPass} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />
        <TextInput placeholder="Confirm Password" secureTextEntry value={confirm} onChangeText={setConfirm} style={{ backgroundColor:"#cbb7ae", padding:14, borderRadius:24 }} />

        <TouchableOpacity onPress={onSubmit} disabled={busy}
          style={{ backgroundColor:"#4b2e2b", padding:14, borderRadius:10, alignItems:"center", marginTop:6 }}>
          <Text style={{ color:"#fff", fontWeight:"800" }}>{busy ? "Creating..." : "Sign Up"}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
