import { getData, update, genId, now } from './store.js';
import { emitToUser } from './realtime.js';

/** Append a notification for a user and push it in realtime. */
export function notifyUser(uid, data) {
  const notification = { id: genId('n'), userId: uid, read: false, createdAt: now(), ...data };
  update((d) => {
    d.notifications.push(notification);
    return d;
  });
  emitToUser(uid, 'notification:new', notification);
  return notification;
}

/** Notify a list of users (e.g. every group member). */
export function notifyMany(uids, data) {
  uids.forEach((uid) => notifyUser(uid, data));
}