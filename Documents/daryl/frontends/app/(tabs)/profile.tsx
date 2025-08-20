import { View, Text, TouchableOpacity } from "react-native";
import { useAuth } from "../../hooks/useAuth";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 16, gap: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: "800" }}>Hi, {user?.display_name}</Text>
      <TouchableOpacity onPress={signOut} style={{ borderWidth:1, borderColor:"#333", padding:14, borderRadius:12, alignItems:"center" }}>
        <Text style={{ fontWeight: "700" }}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
}
