// components/PoseOverlay.tsx
import React from "react";
import Svg, { Circle, Line } from "react-native-svg";
import { KP } from "../hooks/useSquatSession";

// MediaPipe body connections (subset sufficient for squat)
const C: [number, number][] = [
  [11, 12], [11, 23], [12, 24], // shoulders-hips
  [23, 24],
  [23, 25], [25, 27],           // left hip-knee-ankle
  [24, 26], [26, 28],           // right hip-knee-ankle
];

export function PoseOverlay({
  width, height, kps, color = "#22c55e", thickness = 4,
}: { width: number; height: number; kps: KP[]; color?: string; thickness?: number }) {
  const map = new Map<number, KP>(kps.map(k => [k.index, k]));
  const toXY = (i: number) => {
    const p = map.get(i); if (!p) return null;
    return { x: p.x * width, y: p.y * height };
  };

  return (
    <Svg width={width} height={height}>
      {C.map(([a, b], i) => {
        const A = toXY(a), B = toXY(b);
        if (!A || !B) return null;
        return <Line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={color} strokeWidth={thickness} strokeLinecap="round" />;
      })}
      {[11,12,23,24,25,26,27,28].map((i) => {
        const P = toXY(i); if (!P) return null;
        return <Circle key={`c-${i}`} cx={P.x} cy={P.y} r={thickness * 0.7} fill={color} />;
      })}
    </Svg>
  );
}
