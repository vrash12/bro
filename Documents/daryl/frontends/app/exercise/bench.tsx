import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";

export default function BenchDetail() {
  const router = useRouter();
  const { api } = useAuth();

  const startBench = async () => {
    const r = await api.post("/api/workouts/start", { exercise_key: "bench" });
    const { workout_id, set_id } = r.data;
    router.push({ pathname: "/workout/bench", params: { setId: String(set_id), workoutId: String(workout_id) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 16 }}>
      <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="arrow-back" size={24} color="#111" />
      </TouchableOpacity>

      <Text style={{ fontSize: 28, fontWeight: "800", textAlign: "center", marginTop: 4 }}>Bench Press</Text>

      <View style={{ alignItems: "center", marginTop: 12, marginBottom: 8 }}>
        <LinearGradient colors={["#0ea5e9", "#2563eb"]} style={{ width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="barbell" size={58} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={{ textAlign: "center", fontWeight: "800", fontSize: 16 }}>Upper-Body Strength</Text>
      <Text style={{ textAlign: "center", color: "#374151", marginHorizontal: 22, marginTop: 6 }}>
        Targets chest, triceps, and shoulders. Place the camera **side-on** at mid-torso height for best tracking.
      </Text>

      <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 12 }}>
        <Chip text="3 sets × 10 reps" />
        <Chip text="90 sec rest" />
      </View>

      <Text style={{ fontWeight: "800", marginTop: 18, marginBottom: 8 }}>Tips</Text>
      <Bullet>Scapula retracted, feet planted</Bullet>
      <Bullet>Elbows 45–70° from torso, wrists stacked</Bullet>
      <Bullet>Bar path slightly J-shaped (down to sternum, up toward eyes)</Bullet>

      <TouchableOpacity onPress={startBench} style={{ backgroundColor: "#2563eb", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginTop: "auto" }}>
        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>Start</Text>
      </TouchableOpacity>
    </View>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: "#1f2937", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 }}>
      <Text style={{ color: "#fff", fontWeight: "800" }}>{text}</Text>
    </View>
  );
}
function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
      <Text style={{ marginTop: 2 }}>•</Text>
      <Text style={{ flex: 1 }}>{children}</Text>
    </View>
  );
}
