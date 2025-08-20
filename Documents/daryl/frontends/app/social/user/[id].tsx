// app/social/user/[id].tsx
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useFollow } from "../../../hooks/useSocial";

export default function UserProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const uid = Number(id);
  const { profile, follow, unfollow } = useFollow();
  const [data, setData] = useState<any>(null);

  useEffect(() => { profile(uid).then(r => setData(r.data)); }, [uid]);

  if (!data) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Text>Loading…</Text></View>;

  const toggleFollow = async () => {
    if (data.viewer_is_following) await unfollow(uid);
    else await follow(uid);
    const r = await profile(uid); setData(r.data);
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 22, fontWeight: "900" }}>{data.display_name}</Text>
      <Text style={{ color: "#6b7280" }}>@{data.username}</Text>
      <View style={{ flexDirection: "row", gap: 16, marginVertical: 12 }}>
        <Text>Posts {data.counts.posts}</Text>
        <Text>Followers {data.counts.followers}</Text>
        <Text>Following {data.counts.following}</Text>
      </View>
      <TouchableOpacity onPress={toggleFollow} style={{ backgroundColor: "#111", padding: 12, borderRadius: 10, alignItems: "center", width: 140 }}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>{data.viewer_is_following ? "Unfollow" : "Follow"}</Text>
      </TouchableOpacity>
    </View>
  );
}
