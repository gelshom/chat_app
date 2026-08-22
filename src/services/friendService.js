import { api } from './api';
import { getUser } from './userService';

export async function sendFriendRequest(from, to) {
  await api.post(`/friends/request/${to.uid}`);
}

export const subscribeIncomingRequests = (uid, cb) => {
  let active = true;
  const load = async () => {
    try {
      const res = await api.get('/friends/requests');
      const items = await Promise.all(
        res.requests.map(async (r) => ({
          ...r,
          from: await getUser(r.senderId),
        }))
      );
      if (active) cb(items);
    } catch {}
  };
  load();
  const interval = setInterval(load, 3000);
  return () => {
    active = false;
    clearInterval(interval);
  };
};

export const subscribeFriends = (uid, cb) => {
  let active = true;
  const load = async () => {
    try {
      const res = await api.get('/friends');
      if (active) cb(res.friends || []);
    } catch (err) {
      console.error('[friendService] subscribeFriends failed:', err);
    }
  };
  load();
  const interval = setInterval(load, 3000);
  return () => {
    active = false;
    clearInterval(interval);
  };
};

export async function acceptFriendRequest(request, me) {
  await api.post(`/friends/requests/${request.id}/accept`);
}

export const declineFriendRequest = async (requestId) => {
  await api.delete(`/friends/requests/${requestId}`);
};

export const removeFriend = async (me, friend) => {
  await api.delete(`/friends/${friend.uid}`);
};

export const relationship = async (me, otherUid) => {
  try {
    const res = await api.get(`/friends/status/${otherUid}`);
    return res.status;
  } catch {
    return 'none';
  }
};
