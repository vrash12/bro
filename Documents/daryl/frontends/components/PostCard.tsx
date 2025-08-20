// app/components/PostCard.tsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FeedItem } from "../hooks/useSocial";
import { Link } from "expo-router";

export function PostCard({
  item, onLike, onUnlike, onOpenComments,
}: { item: FeedItem; onLike: () => void; onUnlike: () => void; onOpenComments: () => void; }) {
  const liked = item.viewer_has_liked;
  return (
    <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#eee" }}>
      <Text style={{ fontWeight: "700", marginBottom: 4 }}>User #{item.user_id}</Text>
      {!!item.content && <Text style={{ color: "#111" }}>{item.content}</Text>}
      {!!item.media_url && <View style={{ height: 160, backgroundColor: "#ddd", borderRadius: 10, marginTop: 8 }} />}

      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, marginTop: 10 }}>
        <TouchableOpacity onPress={liked ? onUnlike : onLike} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name={liked ? "heart" : "heart-outline"} size={20} color={liked ? "#ef4444" : "#111"} />
          <Text>{item.like_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenComments} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color="#111" />
          <Text>{item.comment_count}</Text>
        </TouchableOpacity>
        <Text style={{ color: "#6b7280", marginLeft: "auto" }}>{new Date(item.created_at).toLocaleString()}</Text>
      </View>
    </View>
  );
}
