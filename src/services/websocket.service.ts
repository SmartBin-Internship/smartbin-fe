import { io, Socket } from "socket.io-client";
import { getAuthToken } from "../utils/auth";

const WS_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

type Handler = (payload: unknown) => void;

class WebsocketClient {
  private socket: Socket | null = null;
  private handlers = new Map<string, Set<Handler>>();
  private windowBridgeBound = false;

  connect() {
    const token = getAuthToken();
    if (!token) return;

    if (this.socket?.connected) return;

    this.socket?.disconnect();

    this.socket = io(WS_URL, {
      path: "/socket.io",
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    this.socket.on("connect", () => {
      console.info("[ws] connected", this.socket?.id);
    });

    this.socket.on("disconnect", (reason) => {
      console.info("[ws] disconnected", reason);
    });

    this.socket.on("connect_error", (err) => {
      console.warn("[ws] connect_error", err.message);
    });

    // Re-bind app listeners
    for (const [event, set] of this.handlers) {
      for (const fn of set) {
        this.socket.on(event, fn);
      }
    }

    // Bridge backend events → window events (once per connect)
    if (!this.windowBridgeBound) {
      this.windowBridgeBound = true;
      this.bindWindowBridge();
    }
  }

  /**
   * Backend emits `maintenance:updated` (or `maintenance:created`,
   */
  private bindWindowBridge() {
    const forward = (event: string) => {
      this.on(event, () => {
        window.dispatchEvent(new Event("maintenance-updated"));
      });
    };

    forward("maintenance:updated");
    forward("maintenance:created");
    forward("maintenance:acknowledged");
    forward("maintenance:resolved");
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  on(event: string, handler: Handler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler);
    this.socket?.on(event, handler);

    return () => this.off(event, handler);
  }

  off(event: string, handler: Handler) {
    this.handlers.get(event)?.delete(handler);
    this.socket?.off(event, handler);
  }
}

export const websocketService = new WebsocketClient();
