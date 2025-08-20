// hooks/useRunTracker.ts
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { LatLng } from "react-native-maps";
import { useAuth } from "./useAuth";

/**
 * Foreground run tracker:
 * - Requests location permission
 * - Tracks route/distance with haversine
 * - Start / Pause / Resume / Stop
 * - On stop: POST summary + path to backend
 */

type Status = "idle" | "running" | "paused" | "stopped";

type PointT = { lat: number; lon: number; t: number };

export function useRunTracker({ goalKm = 5 }: { goalKm?: number }) {
  const { api } = useAuth();
  const [status, setStatus] = useState<Status>("idle");
  const [route, setRoute] = useState<LatLng[]>([]);
  const [distanceM, setDistanceM] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const runId = useRef<number | null>(null);
  const watchSub = useRef<Location.LocationSubscription | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPoint = useRef<LatLng | null>(null);
  const pathWithTime = useRef<PointT[]>([]);
  const startedAt = useRef<number>(0);

  const clearWatch = () => {
    watchSub.current?.remove();
    watchSub.current = null;
  };

  const stopTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const startTimer = () => {
    stopTimer();
    timer.current = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 1000);
  };

  const start = async () => {
    const { status: p } = await Location.requestForegroundPermissionsAsync();
    if (p !== "granted") return;

    setStatus("running");
    setRoute([]);
    pathWithTime.current = [];
    setDistanceM(0);
    setElapsedSec(0);
    lastPoint.current = null;
    startedAt.current = Date.now();
    startTimer();

    // create run on backend
    const r = await api.post("/api/runs/start", { goal_km: goalKm });
    runId.current = r.data.run_id;

    watchSub.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Highest,
        timeInterval: 1000,
        distanceInterval: 2,
        mayShowUserSettingsDialog: true,
      },
      handlePosition
    );
  };

  const handlePosition = (loc: Location.LocationObject) => {
    if (status !== "running") return;

    const coord: LatLng = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
    const t = loc.timestamp ?? Date.now();

    // Ignore very inaccurate fixes
    if (loc.coords.accuracy && loc.coords.accuracy > 35) return;

    if (lastPoint.current) {
      const d = haversine(lastPoint.current, coord);
      const prevT = pathWithTime.current.length
        ? pathWithTime.current[pathWithTime.current.length - 1].t
        : t - 1000;
      const dt = Math.max(1, (t - prevT) / 1000);
      const speed = d / dt; // m/s

      // Anti-spike filter: ignore unrealistic jumps
      if (speed > 7) return;

      setDistanceM((prev) => prev + d);
    }

    lastPoint.current = coord;
    setRoute((prev) => [...prev, coord]);
    pathWithTime.current.push({ lat: coord.latitude, lon: coord.longitude, t });
  };

  const pause = () => {
    if (status !== "running") return;
    setStatus("paused");
    clearWatch();
    stopTimer();
  };

  const resume = async () => {
    if (status !== "paused") return;
    setStatus("running");
    startedAt.current = Date.now() - elapsedSec * 1000; // keep elapsed
    startTimer();
    watchSub.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Highest,
        timeInterval: 1000,
        distanceInterval: 2,
      },
      handlePosition
    );
  };

  const stop = async () => {
    clearWatch();
    stopTimer();
    setStatus("stopped");
    const payload = {
      run_id: runId.current,
      distance_m: Math.round(distanceM),
      duration_sec: elapsedSec,
      path: pathWithTime.current,
    };
    try {
      await api.post("/api/runs/finish", payload);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    return () => {
      clearWatch();
      stopTimer();
    };
  }, []);

  const progress01 = Math.min(1, distanceM / (goalKm * 1000));
  return { status, route, distanceM, elapsedSec, start, pause, resume, stop, progress01 };
}

// Haversine distance (meters)
function haversine(a: LatLng, b: LatLng) {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
