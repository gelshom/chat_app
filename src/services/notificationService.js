import { api } from './api';

export const createNotification = async (userId, data) => {
  await api.post('/notifications', { userId, ...data });
};

export const subscribeNotifications = (uid, cb) => {
  let active = true;
  const load = async () => {
    try {
      const res = await api.get('/notifications');
      if (active) cb(res.notifications);
    } catch {}
  };
  load();
  const interval = setInterval(load, 3000);
  return () => {
    active = false;
    clearInterval(interval);
  };
};

export const readNotification = async (noticeId) => {
  await api.post(`/notifications/${noticeId}/read`);
};

export const deleteNotification = async (noticeId) => {
  await api.delete(`/notifications/${noticeId}`);
};

export const markAllNotificationsRead = async (uid) => {
  await api.post('/notifications/read-all');
};
