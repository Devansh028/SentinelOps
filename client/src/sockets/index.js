import { io } from "socket.io-client";

let socket = null;

/**
 * Initiates the client socket connection.
 * Does not connect automatically to backend yet (autoConnect: false).
 */
export const initiateSocketConnection = (token) => {
  if (socket) return socket;

  const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
  socket = io(socketUrl, {
    auth: { token },
    autoConnect: false
  });

  console.log("[SocketService] Socket client initialized (ready to connect).");
  return socket;
};

/**
 * Get the current socket instance
 */
export const getSocket = () => socket;

/**
 * Disconnect socket connection
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("[SocketService] Socket disconnected.");
  }
};
