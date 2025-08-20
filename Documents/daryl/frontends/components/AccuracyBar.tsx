// components/AccuracyBar.tsx
import { View, Text } from "react-native";

export function AccuracyBar({ value }: { value: number | null }) {
  const v = Math.max(0, Math.min(100, value ?? 0));
  return (
    <View style={{ width: 28, height: 150, borderRadius: 8, backgroundColor: "#e5e7eb", overflow: "hidden", alignItems: "center" }}>
      <View style={{ position: "absolute", bottom: 0, width: "100%", height: `${v}%`, backgroundColor: v >= 70 ? "#22c55e" : v >= 40 ? "#f59e0b" : "#ef4444" }} />
      <Text style={{ position: "absolute", top: 6, fontSize: 12, fontWeight: "700" }}>{v}</Text>
    </View>
  );
}
