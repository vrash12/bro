// app/workout/squat.tsx
import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Dimensions, Alert, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Camera,
  useCameraDevice,
  useCameraFormat,
  useFrameProcessor,
  type Frame,
  type CameraPermissionStatus,
  type CameraPermissionRequestResult,
} from "react-native-vision-camera";
import { runOnJS } from "react-native-reanimated";
import { AccuracyBar } from "../../components/AccuracyBar";
import { PoseOverlay } from "../../components/PoseOverlay";
import { KP, useSquatSession } from "../../hooks/useSquatSession";

// Declare the native frame-processor plugin function (provided by Android code below)
declare const __movenet: (frame: Frame) => readonly { index: number; x: number; y: number; score: number }[] | null;

// Version-agnostic permission union
type Perm = CameraPermissionStatus | "granted" | "unknown";

const USE_VISION = true;

export default function GuidedSquat() {
  const router = useRouter();
  const { setId: setIdStr } = useLocalSearchParams<{ setId: string }>();
  const setId = setIdStr ? Number(setIdStr) : null;

  const { reps, quality, cues, phase, sendKeypoints } = useSquatSession(setId);

  const [permStatus, setPermStatus] = useState<Perm>("unknown");
  const [hasPerm, setHasPerm] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [kcal, setKcal] = useState(0);
  const [landmarks, setLandmarks] = useState<KP[]>([]);

  // Rear camera only (pilot constraint)
  const device = USE_VISION ? useCameraDevice("back") : undefined;
  const format = USE_VISION ? useCameraFormat(device, [{ fps: 30, photoAspectRatio: 3 / 4 }]) : undefined;

  // calories ticker
  useEffect(() => {
    const id = setInterval(() => {
      if (!startedAt) return;
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      const met = 5.0, weight = 70;
      const kcalPerSec = (met * 3.5 * weight) / (200 * 60);
      setKcal(parseFloat((sec * kcalPerSec).toFixed(1)));
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  // Permissions
  useEffect(() => {
    (async () => {
      if (!USE_VISION) { setHasPerm(true); setPermStatus("granted"); setStartedAt(Date.now()); return; }
      const req: CameraPermissionRequestResult = await Camera.requestCameraPermission(); // 'granted' | 'denied'
      setPermStatus(req);
      setHasPerm(req === "granted");

      const status = await Camera.getCameraPermissionStatus(); // may be 'authorized'|'denied'|...
      setPermStatus(status as Perm);

      if (req === "granted") setStartedAt(Date.now());
    })();
  }, []);

  // Map raw keypoints -> subset we care about, then send to server analyzer
  const onPose = useCallback((lms: readonly { index: number; x: number; y: number; score: number }[]) => {
    const mapped: KP[] = lms
      .map((p) => ({
        index: p.index,
        x: clamp01(p.x),
        y: clamp01(p.y),
        score: p.score ?? 1,
      }))
      .filter((p) => [11, 12, 23, 24, 25, 26, 27, 28].includes(p.index));
    setLandmarks(mapped);
    sendKeypoints(mapped);
  }, [sendKeypoints]);

  const goodForm = (quality ?? 0) >= 70 && !(cues?.length);
  const onStop = () => router.back();

  // Native worklet frame processor (MoveNet)
  const frameProcessor = useFrameProcessor((frame: Frame) => {
    "worklet";
    try {
      const kps = __movenet?.(frame);
      if (kps && kps.length > 0) {
        // hand off to JS/UI thread
        // @ts-ignore: worklet -> JS
        runOnJS(onPose)(kps);
      }
    } catch (e) {
      // swallow in worklet
    }
  }, [onPose]);

  if (USE_VISION && !hasPerm) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.permissionText}>Camera permission needed</Text>
        <Text style={styles.permissionStatus}>{`Status: ${permStatus}`}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Timer */}
      <Text style={styles.timerText}>{formatElapsed(startedAt)}</Text>

      {/* Live video with overlay */}
      <View style={styles.cameraContainer}>
        {USE_VISION && device && hasPerm ? (
          <Camera
            style={styles.camera}
            device={device}
            format={format}
            isActive={true}
            onInitialized={() => console.log("[Camera] initialized")}
            onError={(e: any) => {
              console.log("[Camera] error", e);
              Alert.alert("Camera error", String(e?.message ?? e));
            }}
            frameProcessor={frameProcessor}   // ✅ supported prop
            // NOTE: remove unsupported props for your version:
            // fps={30}
            // frameProcessorFps={30}
          />
        ) : (
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.cameraText}>Camera preview here</Text>
            <Text style={styles.cameraText}>{`perm: ${permStatus} | device: ${device ? "ok" : "none"} | format: ${format ? "ok" : "none"}`}</Text>
          </View>
        )}

        {/* Skeleton overlay */}
        <View style={styles.overlayContainer}>
          <PoseOverlay
            width={Dimensions.get("window").width}
            height={Math.floor((Dimensions.get("window").width * 4) / 3)}
            kps={landmarks}
            color={goodForm ? "#22c55e" : "#ef4444"}
            thickness={4}
          />
        </View>
      </View>

      {/* Right side column (steps + accuracy) */}
      <View style={styles.rightColumn}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stepsHeader}>STEPS</Text>
          <Text style={styles.stepsText}>
            1. Stand feet shoulder-width{"\n"}
            2. Brace core, chest up{"\n"}
            3. Hips back, knees out{"\n"}
            4. Hit depth, then drive up
          </Text>
        </View>
        <AccuracyBar value={quality} />
      </View>

      {/* Cue & counters */}
      <View style={styles.cueContainer}>
        <Text style={[styles.cueText, { color: goodForm ? "#16a34a" : "#b91c1c" }]}>
          {cues?.[0] ?? (goodForm ? "Looking good! Keep rhythm." : "Find your stance and start descent.")}
        </Text>
        <View style={styles.counterRow}>
          <CounterBox label="Reps" value={reps} />
          <CounterBox label="kcal" value={kcal.toFixed(0)} />
          <CounterBox label="Phase" value={phase === "down" ? "Down" : "Up"} />
        </View>
      </View>

      <View style={styles.finishContainer}>
        <TouchableOpacity onPress={onStop} style={styles.finishButton}>
          <Text style={styles.finishButtonText}>Finish Set</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function CounterBox({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.counterBox}>
      <Text style={styles.counterValue}>{value}</Text>
      <Text style={styles.counterLabel}>{label}</Text>
    </View>
  );
}

function formatElapsed(startedAt: number | null) {
  if (!startedAt) return "0:00";
  const s = Math.floor((Date.now() - startedAt) / 1000);
  const m = String(Math.floor(s / 60)).padStart(1, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${m}:${ss}`;
}

function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 40 },
  centeredContainer: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  permissionText: { fontSize: 16, marginBottom: 8 },
  permissionStatus: { color: "#6b7280" },
  timerText: { textAlign: "center", marginTop: 8, fontSize: 24, fontWeight: "800" },
  cameraContainer: { aspectRatio: 3 / 4, width: "100%", backgroundColor: "#000" },
  camera: { flex: 1 },
  cameraPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16 },
  cameraText: { color: "#fff", fontWeight: "700" },
  overlayContainer: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  rightColumn: { flexDirection: "row", padding: 12, gap: 12, alignItems: "center" },
  stepsHeader: { fontWeight: "800", marginBottom: 6 },
  stepsText: { color: "#374151" },
  cueContainer: { alignItems: "center", paddingHorizontal: 16 },
  cueText: { fontStyle: "italic", marginVertical: 6 },
  counterRow: { flexDirection: "row", gap: 16, alignItems: "center", marginBottom: 6 },
  finishContainer: { flexDirection: "row", justifyContent: "center", gap: 12, padding: 12 },
  finishButton: { backgroundColor: "#ef4444", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  finishButtonText: { color: "#fff", fontWeight: "800" },
  counterBox: { minWidth: 90, padding: 10, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  counterValue: { fontSize: 18, fontWeight: "800" },
  counterLabel: { color: "#6b7280", fontWeight: "700" },
});
