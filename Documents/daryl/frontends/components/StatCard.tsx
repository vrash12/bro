// components/StatCard.tsx
import { View, Text } from "react-native";
import { theme } from "../constants/theme";

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.card,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <Text style={{ color: theme.muted, fontSize: 12 }}>{label}</Text>
      <Text style={{ fontSize: 20, fontWeight: "800", marginTop: 6 }}>{value}</Text>
    </View>
  );
}
