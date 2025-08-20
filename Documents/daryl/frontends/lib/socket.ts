// lib/socket.ts
import { io, Socket } from "socket.io-client";
import EncryptedStorage from "react-native-encrypted-storage";
import Constants from "expo-constants";

const API_BASE =
  (Constants.expoConfig as any)?.extra?.apiBase ??
  process.env.EXPO_PUBLIC_API_BASE ??
  "http://192.168.1.7:5000";

let socket: Socket | null = null;

export async function getSocket() {
  if (socket && socket.connected) return socket;
  const token = await EncryptedStorage.getItem("jwt");
  // Use ws:// when API_BASE is http://  (simple replace is fine for dev)
  const url = API_BASE.replace(/^http/, "ws");
  socket = io(url, {
    transports: ["websocket"],
    path: "/socket.io",
    auth: { token },
  });
  return socket;
}

export function closeSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
