import { api } from './api';

export const getUser = async (uid) => {
  const res = await api.get(`/users/u/${uid}`);
  return res.user;
};

export const searchUsers = async (term, uid) => {
  const res = await api.get(`/users/search?q=${encodeURIComponent(term)}`);
  return res.users;
};

export const updateUser = async (uid, changes) => {
  const res = await api.patch(`/users/profile`, changes);
  return res.user;
};
