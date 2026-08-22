/**
 * Thin wrapper around Socket.IO so REST controllers can push realtime
 * events to connected clients. Keeps Socket.IO optional: if no client is
 * connected the emit calls are simply no-ops.
 */
let ioInstance = null;

export function setIO(io) {
  ioInstance = io;
}

export function getIO() {
  return ioInstance;
}

export function roomForUser(uid) {
  return `user:${uid}`;
}

export function roomForChat(chatId) {
  return `chat:${chatId}`;
}

/** Emit an event to every device of a single user. */
export function emitToUser(uid, event, payload) {
  if (!ioInstance || !uid) return;
  ioInstance.to(roomForUser(uid)).emit(event, payload);
}

/** Emit an event to every member of a chat (direct or group). */
export function emitToChat(chatId, event, payload) {
  if (!ioInstance || !chatId) return;
  ioInstance.to(roomForChat(chatId)).emit(event, payload);
}

/** Emit to everyone (broadcast). */
export function emitBroadcast(event, payload) {
  if (!ioInstance) return;
  ioInstance.emit(event, payload);
}