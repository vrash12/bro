// app/social/guilds.tsx
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList } from "react-native";
import { useAuth } from "../../hooks/useAuth";
import { getSocket } from "../../lib/socket";


export default function GuildsRaid() {
  const { api } = useAuth();
  const [name, setName] = useState("");
  const [guildId, setGuildId] = useState<number | null>(null);
  const [raid, setRaid] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const s = await getSocket();
      s.on("raid:started", (p:any) => setRaid(p));
      s.on("raid:progress", (p:any) => setRaid(p));
    })();
  }, []);

  const createGuild = async () => {
    const r = await api.post("/api/social/guilds", { name: name.trim() });
    setGuildId(r.data.id);
  };
  const joinGuild = async () => { if (!guildId) return; await api.post(`/api/social/guilds/${guildId}/join`); };
  const startRaid = async () => { if (!guildId) return; const r = await api.post(`/api/social/guilds/${guildId}/raid/start`); setRaid(r.data); };
  const contribute = async (amount: number) => { if (!raid) return; const r = await api.post(`/api/social/raids/${raid.raid_id}/contribute`, { metric_type: "reps", amount }); setRaid(r.data); };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 24, fontWeight: "800" }}>Guilds & Weekend Raid</Text>

      <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
        <TextInput placeholder="Guild name" value={name} onChangeText={setName} style={{ flex: 1, borderWidth: 1, borderColor: "#eee", borderRadius: 8, padding: 10 }} />
        <TouchableOpacity onPress={createGuild} style={{ backgroundColor: "#111", padding: 10, borderRadius: 8 }}>
          <Text style={{ color: "#fff", fontWeight: "800" }}>Create</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput placeholder="Guild ID" keyboardType="number-pad" onChangeText={(t) => setGuildId(Number(t || 0))} style={{ flex: 1, borderWidth: 1, borderColor: "#eee", borderRadius: 8, padding: 10 }} />
        <TouchableOpacity onPress={joinGuild} style={{ backgroundColor: "#111", padding: 10, borderRadius: 8 }}>
          <Text style={{ color: "#fff", fontWeight: "800" }}>Join</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={startRaid} style={{ backgroundColor: "#ef4444", padding: 10, borderRadius: 8 }}>
          <Text style={{ color: "#fff", fontWeight: "800" }}>Start Raid</Text>
        </TouchableOpacity>
      </View>

      {!!raid && (
        <View style={{ marginTop: 16, padding: 12, borderWidth: 1, borderColor: "#eee", borderRadius: 10 }}>
          <Text style={{ fontWeight: "800" }}>Raid #{raid.raid_id}</Text>
          <Text>Boss HP remaining: {raid.boss_hp_remaining}</Text>
          <Text>Status: {raid.status}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <TouchableOpacity onPress={() => contribute(10)} style={{ backgroundColor: "#10b981", padding: 10, borderRadius: 8 }}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>+10 reps</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => contribute(30)} style={{ backgroundColor: "#16a34a", padding: 10, borderRadius: 8 }}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>+30 reps</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
