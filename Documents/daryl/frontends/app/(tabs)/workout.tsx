// app/(tabs)/workout.tsx
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useMemo, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Link } from "expo-router";

type Exercise = {
  key: string;
  name: string;
  category: "Legs" | "Chest" | "Core";
  difficulty: "Easy" | "Moderate" | "Hard";
  xp: number;
  reps: number;
  thumb?: string;
  route?: string;
};

const DATA: Exercise[] = [
  { key: "squat", name: "Squat", category: "Legs", difficulty: "Easy", xp: 20, reps: 20, thumb: "https://via.placeholder.com/80x60", route: "/exercise/squat" },
  { key: "lunges", name: "Lunges", category: "Legs", difficulty: "Easy", xp: 20, reps: 20, thumb: "https://via.placeholder.com/80x60" },
  { key: "pushup", name: "Push up", category: "Chest", difficulty: "Easy", xp: 20, reps: 20, thumb: "https://via.placeholder.com/80x60" },
  { key: "situps", name: "Sit Ups", category: "Core", difficulty: "Moderate", xp: 20, reps: 20, thumb: "https://via.placeholder.com/80x60" },
];

const CATS = ["Legs", "Chest", "Core"] as const;

export default function WorkoutLibrary() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("Legs");

  const filtered = useMemo(() => DATA.filter(d => d.category === cat), [cat]);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header with XP/Level */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, flexDirection: "row", alignItems: "flex-start" }}>
        <Text style={{ fontSize: 24, fontWeight: "800", flex: 1 }}>Available Exercise</Text>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontWeight: "800" }}>120 XP</Text>
          <Text style={{ color: "#6b7280", fontWeight: "700" }}>Lvl 2</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={{ color: "#6b7280", marginBottom: 6 }}>3 of 5 exercises</Text>
        <View style={{ height: 8, backgroundColor: "#111", borderRadius: 999, overflow: "hidden" }}>
          <View style={{ width: "60%", height: 8, backgroundColor: "#fbbf24" }} />
        </View>
      </View>

      {/* Category pills */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, marginTop: 12 }}>
        {CATS.map((c) => (
          <TouchableOpacity key={c} onPress={() => setCat(c)} style={[styles.pill, cat === c && styles.pillActive]}>
            <Text style={[styles.pillText, cat === c && styles.pillTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
        <MaterialIcons name="chevron-right" size={24} color="#111" style={{ marginLeft: "auto" }} />
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 12 }}
        renderItem={({ item }) => (
          <GradientCard>
            <View style={styles.cardBody}>
              <Image
                source={{ uri: item.thumb || "https://via.placeholder.com/80x60" }}
                style={styles.thumb}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.sub}>{item.difficulty}</Text>
                <View style={{ flexDirection: "row", gap: 10, marginTop: 8, alignItems: "center" }}>
                  <Badge text={`${item.xp} XP`} />
                  <Text style={styles.reps}>{item.reps} Reps</Text>
                </View>
              </View>
              {item.route ? (
                <Link href={item.route} asChild>
                  <TouchableOpacity style={styles.playBtn}>
                    <Ionicons name="play" size={18} color="#111" />
                  </TouchableOpacity>
                </Link>
              ) : (
                <View style={[styles.playBtn, { opacity: 0.4 }]}><Ionicons name="play" size={18} color="#111" /></View>
              )}
            </View>
          </GradientCard>
        )}
      />
    </View>
  );
}

function GradientCard({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient
      colors={["#ff8456", "#ff5d5f"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 16, padding: 10 }}
    >
      <View style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 12 }}>
        {children}
      </View>
    </LinearGradient>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: "#fde68a", paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999 }}>
      <Text style={{ fontSize: 12, fontWeight: "800", color: "#111" }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  pillActive: { backgroundColor: "#111", borderColor: "#111" },
  pillText: { fontWeight: "800", color: "#111" },
  pillTextActive: { color: "#fff" },
  cardBody: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 12 },
  thumb: { width: 64, height: 48, borderRadius: 10, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "900", color: "#111" },
  sub: { color: "#111", opacity: 0.8, marginTop: 2 },
  reps: { color: "#fff", fontWeight: "700" },
  playBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
});
