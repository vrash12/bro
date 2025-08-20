// app/(tabs)/social.tsx
import React, { useEffect } from "react";
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from "react-native";
import { Link, useRouter } from "expo-router";
import { useSocialFeed } from "../../hooks/useSocial";
import { PostCard } from "../../components/PostCard";

export default function SocialFeed() {
  const { items, loading, load, canLoadMore, like, unlike } = useSocialFeed();
  const router = useRouter();

  useEffect(() => { load(true); }, []);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: "#f8fafc" }}
      contentContainerStyle={{ padding: 12, gap: 12 }}
      data={items}
      keyExtractor={(it) => String(it.id)}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => load(true)} />}
      renderItem={({ item }) => (
        <PostCard
          item={item}
          onLike={() => like(item.id)}
          onUnlike={() => unlike(item.id)}
          onOpenComments={() => router.push({ pathname: "/social/post/[id]", params: { id: String(item.id) } })}
        />
      )}
      onEndReached={() => { if (canLoadMore && !loading) load(false); }}
      ListHeaderComponent={
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 24, fontWeight: "800" }}>Community</Text>
          <Link href="/social/new" asChild>
            <TouchableOpacity style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: "#111" }}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>New Post</Text>
            </TouchableOpacity>
          </Link>
        </View>
      }
    />
  );
}
