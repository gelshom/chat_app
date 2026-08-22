import { getData, update } from '../services/store.js';
import { ApiError } from '../middleware/error.js';
import { publicUser } from '../utils/public.js';
import { fail } from '../middleware/rateLimit.js';

export async function getProfile(req, res) {
  const { uid } = req.params;
  const data = getData();
  const user = data.users.find((u) => u.uid === uid);
  if (!user) throw new ApiError(404, 'User not found.');
  res.json({ ok: true, user: publicUser(user, data, req.userId) });
}

export async function getMe(req, res) {
  const data = getData();
  const user = data.users.find((u) => u.uid === req.userId);
  if (!user) throw new ApiError(404, 'User not found.');
  res.json({ ok: true, user: publicUser(user, data, req.userId) });
}

export async function searchUsers(req, res) {
  const { q, limit = 20 } = req.query;
  const term = String(q || '').trim().toLowerCase();
  if (!term) return res.json({ ok: true, users: [] });
  const data = getData();
  const users = data.users
    .filter((u) => u.uid !== req.userId)
    .filter(
      (u) =>
        u.username.toLowerCase().includes(term) ||
        (u.displayName || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term)
    )
    .slice(0, Number(limit) || 20)
    .map((u) => publicUser(u, data, req.userId));
  res.json({ ok: true, users });
}

export function updateProfile(req, res) {
  const { displayName, username, bio, photoURL } = req.body || {};
  let cleanUsername = null;
  if (username) {
    cleanUsername = String(username).trim().toLowerCase().replace(/\s+/g, '');
    if (getData().users.some((u) => u.uid !== req.userId && u.username === cleanUsername)) {
      fail(409, 'This username is already taken.');
    }
  }
  const apply = {};
  if (displayName !== undefined) apply.displayName = String(displayName);
  if (bio !== undefined) apply.bio = String(bio);
  if (photoURL !== undefined) apply.photoURL = String(photoURL);
  if (cleanUsername) apply.username = cleanUsername;
  if (Object.keys(apply).length) {
    update((d) => {
      const u = d.users.find((x) => x.uid === req.userId);
      if (u) Object.assign(u, apply);
      return d;
    });
  }
  const data = getData();
  res.json({ ok: true, message: 'Profile updated.', user: publicUser(data.users.find((u) => u.uid === req.userId), data, req.userId) });
}

export function getSettings(req, res) {
  res.json({ ok: true, settings: getData().settings[req.userId] || {} });
}

export function updateSettings(req, res) {
  const patch = { ...(req.body || {}) };
  delete patch.uid;
  update((d) => {
    d.settings[req.userId] = { ...(d.settings[req.userId] || {}), ...patch };
    return d;
  });
  res.json({ ok: true, settings: getData().settings[req.userId] });
}

export function suggestFriends(req, res) {
  const data = getData();
  const me = req.userId;
  const friendIds = new Set(data.friends.filter((f) => f.userId === me).map((f) => f.friendId));
  const requested = new Set(
    data.friendRequests
      .filter((r) => r.senderId === me || r.receiverId === me)
      .map((r) => (r.senderId === me ? r.receiverId : r.senderId))
  );
  const blocked = new Set(
    data.blocks.filter((b) => b.userId === me || b.blockedId === me).map((b) => (b.userId === me ? b.blockedId : b.userId))
  );
  const suggested = data.users
    .filter((u) => u.uid !== me && !friendIds.has(u.uid) && !requested.has(u.uid) && !blocked.has(u.uid))
    .slice(0, 20)
    .map((u) => publicUser(u, data, me));
  res.json({ ok: true, users: suggested });
}