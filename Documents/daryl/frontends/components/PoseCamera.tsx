// components/PoseCamera.tsx
import { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity } from "react-native";

/**
 * Temporary camera stub.
 * - Shows a placeholder view.
 * - Simulates a detected rep every time you tap the screen.
 * 
 * Replace with: react-native-vision-camera + MoveNet (TFLite) or MediaPipe Pose
 * and call props.onRepDetected(qualityScore) from your frame processor.
 */
export function PoseCamera({
  active,
  onRepDetected,
}: {
  active: boolean;
  onRepDetected: (qualityScore: number) => void;
}) {
  const rep = useRef(0);

  useEffect(() => {
    rep.current = 0;
  }, [active]);

  if (!active) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#111" }}>
        <Text style={{ color: "#fff" }}>Camera idle • press Start</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#000" }}
      onPress={() => {
        rep.current += 1;
        const quality = 60 + Math.round(Math.random() * 40);
        onRepDetected(quality);
      }}
      activeOpacity={0.8}
    >
      <Text style={{ color: "#fff" }}>
        Simulated Camera • tap to add rep
      </Text>
    </TouchableOpacity>
  );
}
