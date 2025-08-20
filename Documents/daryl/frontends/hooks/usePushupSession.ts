// app/hooks/usePushupSession.ts
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./useAuth";

export type KP = { index: number; x: number; y: number; score?: number };

type StepOut = {
  rep_detected: boolean;
  rep_index?: number;
  quality_score?: number;
  phase?: "up" | "down";
  angles?: { elbow?: number; hip?: number };
  cues?: string[];
};

export function usePushupSession(setId: number | null) {
  const { api } = useAuth();
  const [reps, setReps] = useState(0);
  const [quality, setQuality] = useState<number | null>(null);
  const [phase, setPhase] = useState<"up" | "down">("up");
  const [cues, setCues] = useState<string[]>([]);
  const t0 = useRef<number>(Date.now());

  // start session when setId appears
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!setId) return;
      await api.post("/api/pose/pushup/session/start", { set_id: setId });
      if (mounted) t0.current = Date.now();
    })();
    return () => { mounted = false; };
  }, [setId]);

  // optional: finish on unmount
  useEffect(() => {
    return () => {
      if (setId) {
        api.post("/api/pose/pushup/session/finish", { set_id: setId }).catch(() => {});
      }
    };
  }, [setId]);

  const sendKeypoints = useCallback(async (mp: KP[]) => {
    if (!setId) return;
    const payload = {
      set_id: setId,
      t_ms: Date.now(),
      mp: mp.map(p => ({ index: p.index, x: p.x, y: p.y, score: p.score ?? 1 })),
    };
    const r = await api.post<StepOut>("/api/pose/pushup/step", payload);
    const out = r.data;
    if (out.rep_detected) setReps(out.rep_index ?? reps + 1);
    if (out.quality_score != null) setQuality(out.quality_score);
    if (out.phase) setPhase(out.phase);
    setCues(out.cues ?? []);
  }, [api, setId, reps]);

  return useMemo(() => ({ reps, quality, phase, cues, sendKeypoints }), [reps, quality, phase, cues, sendKeypoints]);
}
