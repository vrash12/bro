// app/workout/pushup.tsx
import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Dimensions, Alert, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Camera, useCameraDevice, useCameraFormat } from "react-native-vision-camera";
import * as poseDetection from "@tensorflow-models/pose-detection";
import * as tf from "@tensorflow/tfjs";
import { PoseOverlay } from "../../components/PoseOverlay";
import { usePushupSession, KP } from "../../hooks/usePushupSession";
import { AccuracyBar } from "../../components/AccuracyBar";

const USE_VISION = true;

export default function GuidedPushup() {
  const router = useRouter();
  const { setId: setIdStr } = useLocalSearchParams<{ setId: string }>();
  const setId = setIdStr ? Number(setIdStr) : null;

  const { reps, quality, cues, phase, sendKeypoints } = usePushupSession(setId);

  const [permStatus, setPermStatus] = useState<string>("unknown");
  const [hasPerm, setHasPerm] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [kcal, setKcal] = useState(0);
  const [landmarks, setLandmarks] = useState<KP[]>([]);
  const [model, setModel] = useState<poseDetection.PoseDetector | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      if (!startedAt) return;
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      const met = 8.0, weight = 70;
      const kcalPerSec = (met * 3.5 * weight) / (200 * 60);
      setKcal(parseFloat((sec * kcalPerSec).toFixed(1)));
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const device = USE_VISION ? useCameraDevice("front") : undefined;
  const format = USE_VISION ? useCameraFormat(device, [{ fps: 30 }]) : undefined;

  useEffect(() => {
    (async () => {
      if (!USE_VISION) { setHasPerm(true); setPermStatus("skipped"); setStartedAt(Date.now()); return; }
      const s = await Camera.requestCameraPermission();
      setPermStatus(String(s));
      const granted = (s as any) === "authorized" || (s as any) === "granted";
      setHasPerm(granted);
      if (granted) setStartedAt(Date.now());
    })();
  }, []);

  useEffect(() => {
    const loadModel = async () => {
      await tf.ready();
      const detector = await poseDetection.createDetector(poseDetection.SupportedModels.BlazePose, {
        runtime: "tfjs",
        modelType: "full",
      });
      setModel(detector);
    };
    loadModel();
  }, []);

  const onPose = useCallback((lms: any[]) => {
    const mapped: KP[] = lms.map((p: any, i: number) => ({
      index: i, x: clamp01(p.x), y: clamp01(p.y),
      score: p.inFrameLikelihood ?? p.score ?? 1,
    }))
    // keep only indices we need for pushups
    .filter(p => [11,12,13,14,15,16,23,24,27,28].includes(p.index));
    setLandmarks(mapped);
    sendKeypoints(mapped);
  }, [sendKeypoints]);

  const goodForm = (quality ?? 0) >= 70 && !(cues?.length);
  const onStop = () => router.back();

  return (
    <View style={styles.container}>
      <Text style={styles.timerText}>{formatElapsed(startedAt)}</Text>
      <View style={styles.cameraContainer}>
        {USE_VISION && device && hasPerm ? (
          <Camera
            style={styles.camera}
            device={device}
            format={format}
            fps={format ? 30 : undefined}
            isActive={true}
            onInitialized={() => console.log("[Camera] initialized")}
            onError={(e: any) => {
              console.log("[Camera] error", e);
              Alert.alert("Camera error", String(e?.message ?? e));
            }}
            // NOTE: for type safety with VisionCamera v3+, consider useFrameProcessor()
            // This inline any-cast follows your squat screen approach.
            frameProcessor={((frame: any) => {
              if (!model) return;
              model.estimatePoses(frame).then((poses: any) => {
                const landmarks = poses[0]?.keypoints;
                if (landmarks) onPose(landmarks);
              });
            }) as any}
          />
        ) : (
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.cameraText}>Camera preview here</Text>
            <Text style={styles.cameraText}>{`perm: ${permStatus} | device: ${device ? "ok" : "none"} | format: ${format ? "ok" : "none"}`}</Text>
          </View>
        )}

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

      <View style={styles.rightColumn}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stepsHeader}>STEPS</Text>
          <Text style={styles.stepsText}>
            1. Hands under shoulders{"\n"}
            2. Body straight (no sag/pike){"\n"}
            3. Elbows ~45°{"\n"}
            4. Chest close to floor, lockout
          </Text>
        </View>
        <AccuracyBar value={quality} />
      </View>

      <View style={styles.cueContainer}>
        <Text style={[styles.cueText, { color: goodForm ? "#16a34a" : "#b91c1c" }]}>
          {cues?.[0] ?? (goodForm ? "Nice! Keep rhythm." : "Brace core and start descent.")}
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
