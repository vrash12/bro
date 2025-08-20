// app/(tabs)/jogging.tsx
import { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MapView, { Polyline, PROVIDER_GOOGLE, LatLng } from "react-native-maps";
import { useRunTracker } from "../../hooks/useRunTracker";

const GOAL_KM = 5;

export default function JoggingScreen() {
  const { status, route, distanceM, elapsedSec, start, pause, resume, stop, progress01 } =
    useRunTracker({ goalKm: GOAL_KM });

  const region = useMemo(() => {
    const last = route[route.length - 1];
    return last
      ? { latitude: last.latitude, longitude: last.longitude, latitudeDelta: 0.005, longitudeDelta: 0.005 }
      : { latitude: 14.5995, longitude: 120.9842, latitudeDelta: 0.08, longitudeDelta: 0.08 };
  }, [route]);

  const distanceKm = (distanceM / 1000).toFixed(2);
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <Text style={styles.title}>Jogging</Text>

      <View style={styles.mapWrap}>
        <MapView style={StyleSheet.absoluteFill} provider={PROVIDER_GOOGLE} region={region}>
          {route.length > 1 && (
            <Polyline coordinates={route as LatLng[]} strokeColor="#ef4444" strokeWidth={6} />
          )}
        </MapView>
      </View>

      <View style={styles.metricsRow}>
        <Metric title="Distance" value={`${distanceKm} KM`} />
        <Metric title="Time" value={`${mm}:${ss}`} />
      </View>

      <ProgressBar progress={progress01} goalKm={GOAL_KM} distanceKm={Number(distanceKm)} />

      <View style={styles.controls}>
        {status === "idle" || status === "stopped" ? (
          <Primary onPress={start} label="Start" />
        ) : status === "running" ? (
          <>
            <Secondary onPress={pause} label="Pause" />
            <Danger onPress={stop} label="Stop" />
          </>
        ) : (
          <>
            <Primary onPress={resume} label="Resume" />
            <Danger onPress={stop} label="Stop" />
          </>
        )}
      </View>
    </View>
  );
}

function Metric({ title, value }: { title: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function ProgressBar({ progress, goalKm, distanceKm }: { progress: number; goalKm: number; distanceKm: number }) {
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
      <View style={styles.progressOuter}>
        <View style={[styles.progressInner, { width: `${Math.min(100, progress * 100)}%` }]} />
      </View>
      <Text style={{ marginTop: 6, textAlign: "center", fontWeight: "600" }}>
        Progress: {distanceKm.toFixed(2)} / {goalKm.toFixed(2)} km to goal
      </Text>
    </View>
  );
}

const BtnBase = ({ onPress, label, bg, txt }: any) => (
  <TouchableOpacity onPress={onPress} style={[styles.btn, { backgroundColor: bg }]}>
    <Text style={[styles.btnText, { color: txt }]}>{label}</Text>
  </TouchableOpacity>
);
const Primary = (p: any) => <BtnBase {...p} bg="#22c55e" txt="#fff" />;
const Secondary = (p: any) => <BtnBase {...p} bg="#eab308" txt="#000" />;
const Danger = (p: any) => <BtnBase {...p} bg="#ef4444" txt="#fff" />;

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: "800", textAlign: "center", marginTop: 12 },
  mapWrap: {
    height: 280,
    margin: 16,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  metricsRow: { flexDirection: "row", gap: 12, paddingHorizontal: 16 },
  metric: { flex: 1, backgroundColor: "#f3f4f6", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  metricTitle: { fontSize: 12, color: "#374151", fontWeight: "700" },
  metricValue: { fontSize: 22, fontWeight: "800", marginTop: 4 },
  progressOuter: { height: 10, borderRadius: 10, backgroundColor: "#e5e7eb" },
  progressInner: { height: 10, borderRadius: 10, backgroundColor: "#10b981" },
  controls: { flexDirection: "row", gap: 12, padding: 16, justifyContent: "center" },
  btn: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 10 },
  btnText: { fontWeight: "800" },
});
