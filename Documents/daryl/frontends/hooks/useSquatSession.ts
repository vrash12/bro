// hooks/useSquatSession.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export type KP = { index: number; x: number; y: number; score: number };

type Phase = 'down' | 'up';

export function useSquatSession(setId: number | null) {
  const { api } = useAuth();
  const [reps, setReps] = useState(0);
  const [quality, setQuality] = useState<number>(0);
  const [cues, setCues] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>('up');

  const started = useRef(false);
  const lastSent = useRef(0);
  const minInterval = 1000 / 15; // 15 Hz throttle

  useEffect(() => {
    if (!setId) return;
    let mounted = true;
    (async () => {
      try {
        await api.post('/api/pose/squat/session/start', { set_id: setId });
        if (mounted) started.current = true;
      } catch {}
    })();
    return () => {
      mounted = false;
      started.current = false;
      // fire-and-forget
      if (setId) api.post('/api/pose/squat/session/finish', { set_id: setId }).catch(() => {});
    };
  }, [setId, api]);

  const sendKeypoints = useCallback(
    async (kps: KP[]) => {
      if (!setId || !started.current) return;
      const now = Date.now();
      if (now - lastSent.current < minInterval) return;
      lastSent.current = now;

      try {
        const { data } = await api.post('/api/pose/squat/step', {
          set_id: setId,
          t_ms: now,
          keypoints: kps,
        });
        if (typeof data?.quality_score === 'number') setQuality(Math.max(0, Math.min(100, data.quality_score)));
        if (Array.isArray(data?.cues)) setCues(data.cues);
        if (data?.phase === 'down' || data?.phase === 'up') setPhase(data.phase);
        if (data?.rep_detected) {
          const idx = Number(data?.rep_index ?? reps + 1);
          setReps((r) => Math.max(r, idx));
        }
      } catch {}
    },
    [setId, api, reps]
  );

  return { reps, quality, cues, phase, sendKeypoints };
}
