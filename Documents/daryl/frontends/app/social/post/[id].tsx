// app/social/post/[id].tsx
import React from "react";
import { View, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: "800" }}>Post #{id}</Text>
      <Text style={{ marginTop: 8, color: "#6b7280" }}>Detail UI here…</Text>
    </View>
  );
}
