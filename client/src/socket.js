import { io } from "socket.io-client";
import { SOCKET_URL } from "./api";

let socket = null;

export const connectSocket = (token) => {
  if (socket) return socket;
  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
  });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
