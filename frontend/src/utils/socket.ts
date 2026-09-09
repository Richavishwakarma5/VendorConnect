import { io, Socket } from "socket.io-client";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const socket: Socket = io(API_BASE, {
  autoConnect: true,
  transports: ["websocket", "polling"],
});
