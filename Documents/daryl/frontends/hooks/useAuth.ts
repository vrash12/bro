// hooks/useAuth.tsx (replace your AuthProvider with this version)
import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode,
} from "react";
import EncryptedStorage from "react-native-encrypted-storage";
import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import Constants from "expo-constants";

export const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE ??
  (Constants.expoConfig as any)?.extra?.apiBase ??
  "http://192.168.1.7:5000"; // for Android emulator consider 10.0.2.2

export const api = axios.create({ baseURL: API_BASE });

type User = { id: number; username: string; display_name: string };

export type AuthContextValue = {
  user: User | null;
  ready: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (payload: any) => Promise<void>;
  signOut: () => Promise<void>;
  api: typeof api;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const reqId = useRef<number | null>(null);
  const resId = useRef<number | null>(null);

  useEffect(() => {
    reqId.current = api.interceptors.request.use(async (cfg: InternalAxiosRequestConfig) => {
      const token = await EncryptedStorage.getItem("jwt");
      if (token) {
        const headers = AxiosHeaders.from(cfg.headers);
        headers.set("Authorization", `Bearer ${token}`);
        cfg.headers = headers;
      }
      return cfg;
    });
    resId.current = api.interceptors.response.use(
      (r) => r,
      async (err) => {
        if (err?.response?.status === 401) {
          await EncryptedStorage.removeItem("jwt");
          await EncryptedStorage.removeItem("user");
          setUser(null);
        }
        return Promise.reject(err);
      }
    );
    return () => {
      if (reqId.current !== null) api.interceptors.request.eject(reqId.current);
      if (resId.current !== null) api.interceptors.response.eject(resId.current);
    };
  }, []);

  // Bootstrap: if a token exists, set default header FIRST, then call /me
  useEffect(() => {
    (async () => {
      try {
        const token = await EncryptedStorage.getItem("jwt");
        if (!token) return;
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        const r = await api.get("/api/auth/me"); // must accept Bearer token
        setUser(r.data as User);
        await EncryptedStorage.setItem("user", JSON.stringify(r.data));
      } catch {
        await EncryptedStorage.removeItem("jwt");
        await EncryptedStorage.removeItem("user");
        setUser(null);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    const r = await api.post("/api/auth/login", { username, password });
    const token: string = r.data.token;
    await EncryptedStorage.setItem("jwt", token);
    await EncryptedStorage.setItem("user", JSON.stringify(r.data.user));
    api.defaults.headers.common.Authorization = `Bearer ${token}`; // <- ensure immediate auth
    setUser(r.data.user);
  }, []);

  const signUp = useCallback(async (payload: any) => {
    const r = await api.post("/api/auth/register", payload);
    const token: string = r.data.token;
    await EncryptedStorage.setItem("jwt", token);
    await EncryptedStorage.setItem("user", JSON.stringify(r.data.user));
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    setUser(r.data.user);
  }, []);

  const signOut = useCallback(async () => {
    await EncryptedStorage.removeItem("jwt");
    await EncryptedStorage.removeItem("user");
    delete api.defaults.headers.common.Authorization;
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, ready, signIn, signUp, signOut, api }),
    [user, ready, signIn, signUp, signOut]
  );

  return React.createElement(AuthContext.Provider, { value }, children as any);
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
