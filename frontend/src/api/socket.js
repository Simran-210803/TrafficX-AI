import { io } from "socket.io-client";
import { getToken, API_URL } from "../auth";

// Connects only after login (see App.jsx) and sends the JWT with the handshake.
const connection = io(API_URL, {
  autoConnect: false,
  auth: (cb) => cb({ token: getToken() }),
});

// Same UI event surface; demo events are published locally, not over Socket.IO.
const handlers = new Map();
export function publishDemoEvent(name, data) {
  for (const fn of handlers.get(name) || []) fn(data);
}
export const socket = {
  on(name, fn) { if (!handlers.has(name)) handlers.set(name, new Set()); handlers.get(name).add(fn); connection.on(name, fn); },
  off(name, fn) { handlers.get(name)?.delete(fn); connection.off(name, fn); },
  connect() { connection.connect(); },
  disconnect() { connection.disconnect(); },
};
