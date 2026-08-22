import { getData, update, genId, now } from '../services/store.js';
import { ApiError } from '../middleware/error.js';
import { publicUser } from '../utils/public.js';
import { fail } from '../middleware/rateLimit.js';
import { notifyUser } from '../services/notify.service.js';

export function followUser(req, res) {
  const { uid } = req.params;
  if (uid === req.userId) fail(400, 'You cannot follow yourself.');
  if (!getData().users.some((u) => u.uid === uid)) throw new ApiError(404, 'User not found.');
  update((d) => {
    d.following = d.following.filter((f) => !(f.userId === req.userId && f.followingId === uid));
    d.following.push({ id: genId('fo'), userId: req.userId, followingId: uid, createdAt: now() });
    d.followers = d.followers.filter((f) => !(f.userId === uid && f.followerId === req.userId));
    d.followers.push({ id: genId('fl'), userId: uid, followerId: req.userId, createdAt: now() });
    return d;
  });
  const me = getData().users.find((u) => u.uid === req.userId);
  const target = getData().users.find((u) => u.uid === uid);
  notifyUser(uid, { title: 'New follower', body: `${me.username} started following you`, actorId: req.userId, type: 'follow' });
  res.json({ ok: true, message: `You are following @${target?.username}.` });
}

export function unfollowUser(req, res) {
  const { uid } = req.params;
  update((d) => {
    d.following = d.following.filter((f) => !(f.userId === req.userId && f.followingId === uid));
    d.followers = d.followers.filter((f) => !(f.userId === uid && f.followerId === req.userId));
    return d;
  });
  res.json({ ok: true, message: 'Unfollowed.' });
}

export function listFollowers(req, res) {
  const data = getData();
  const followers = data.followers
    .filter((f) => f.userId === req.userId)
    .map((f) => publicUser(data.users.find((u) => u.uid === f.followerId), data, req.userId));
  res.json({ ok: true, followers });
}

export function listFollowing(req, res) {
  const data = getData();
  const following = data.following
    .filter((f) => f.userId === req.userId)
    .map((f) => publicUser(data.users.find((u) => u.uid === f.followingId), data, req.userId));
  res.json({ ok: true, following });
}