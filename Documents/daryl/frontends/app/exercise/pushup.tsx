// app/exercise/pushup.tsx
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";

export default function PushupDetail() {
  const router = useRouter();
  const { api } = useAuth();

  const startPushup = async () => {
    const r = await api.post("/api/workouts/start", { exercise_key: "pushup" });
    const { workout_id, set_id } = r.data;
    router.push({ pathname: "./workout/pushup", params: { setId: String(set_id), workoutId: String(workout_id) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 16 }}>
      <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="arrow-back" size={24} color="#111" />
      </TouchableOpacity>

      <Text style={{ fontSize: 28, fontWeight: "800", textAlign: "center", marginTop: 4 }}>Push-Up</Text>

      <View style={{ alignItems: "center", marginTop: 12, marginBottom: 8 }}>
        <LinearGradient colors={["#ff8456", "#ff5d5f"]} style={{ width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="body" size={58} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={{ textAlign: "center", fontWeight: "800", fontSize: 16 }}>Chest & Core</Text>
      <Text style={{ textAlign: "center", color: "#374151", marginHorizontal: 22, marginTop: 6 }}>
        Classic bodyweight move that builds chest, shoulders, triceps and a rock-solid plank.
      </Text>

      <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 12 }}>
        <Chip text="3 sets × 12 reps" />
        <Chip text="60 sec rest" />
      </View>

      <Text style={{ fontWeight: "800", marginTop: 18, marginBottom: 8 }}>Tips</Text>
      <Bullet>Hands under shoulders, body straight</Bullet>
      <Bullet>Elbows ~45° from torso</Bullet>
      <Bullet>Chest close to floor, full lockout</Bullet>

      <TouchableOpacity onPress={startPushup} style={{ backgroundColor: "#ef4444", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginTop: "auto" }}>
        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>Start</Text>
      </TouchableOpacity>
    </View>
  );
}
function Chip({ text }: { text: string }) {
  return <View style={{ backgroundColor: "#8b5e34", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 }}>
    <Text style={{ color: "#fff", fontWeight: "800" }}>{text}</Text>
  </View>;
}
function Bullet({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
    <Text style={{ marginTop: 2 }}>•</Text>
    <Text style={{ flex: 1 }}>{children}</Text>
  </View>;
}
