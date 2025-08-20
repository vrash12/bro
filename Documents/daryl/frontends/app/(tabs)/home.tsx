// app/(tabs)/home.tsx
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from "react-native";
import { useEffect, useState } from "react";
import { Link, useRouter } from "expo-router";
import { StatCard } from "../../components/StatCard";
import { theme } from "../../constants/theme";
import { useAuth } from "../../hooks/useAuth";

type Quest = { id: number; title: string; reward_points: number; progress: number };

export default function HomeScreen() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { api, user, ready, signOut } = useAuth();
  const router = useRouter();

  // if not authenticated, go to sign-in
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/(auth)/sign-in");
  }, [ready, user]);

  const load = async () => {
    setRefreshing(true);
    try {
      const r = await api.get("/api/quests/today");
      setQuests(r.data || []);
    } catch {
      setQuests([]);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (!ready || !user) {
    // simple splash while deciding where to go
    return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Loading…</Text>
    </View>;
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, gap: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
      data={quests}
      keyExtractor={(q) => String(q.id)}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={theme.h1}>FitQuest</Text>
            <TouchableOpacity
              onPress={async () => { await signOut(); router.replace("/(auth)/sign-in"); }}
              style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: theme.border }}
            >
              <Text style={{ fontWeight: "700" }}>Logout</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <StatCard label="Streak" value="3 days" />
            <StatCard label="Points" value="1,540" />
            <StatCard label="Rank" value="#12" />
          </View>
          <Text style={theme.h2}>Today’s Quests</Text>
        </View>
      }
      renderItem={({ item }) => (
        <Link href="/(tabs)/workout" asChild>
          <View style={{
            backgroundColor: theme.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: theme.border,
          }}>
            <Text style={theme.itemTitle}>{item.title}</Text>
            <Text style={{ color: theme.muted, marginTop: 4 }}>
              Reward: {item.reward_points} pts • Progress: {Math.round(item.progress * 100)}%
            </Text>
            <Text style={{ marginTop: 8, color: theme.link }}>Start workout →</Text>
          </View>
        </Link>
      )}
      ListEmptyComponent={<Text style={{ color: theme.muted, marginTop: 24 }}>
        No quests yet. Head to the Workout tab to begin.
      </Text>}
    />
  );
}
