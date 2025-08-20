// app/(tabs)/leaderboard.tsx
import React from "react";
import { View, Text } from "react-native";

export default function LeaderboardScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize: 22, fontWeight: "800" }}>Leaderboard</Text>
      <Text style={{ marginTop: 8, color: "#6b7280" }}>Coming soon…</Text>
    </View>
  );
}
