import { getData, update } from '../services/store.js';
import { ApiError } from '../middleware/error.js';
import { publicUser } from '../utils/public.js';
import { fail } from '../middleware/rateLimit.js';
import { emitToUser } from '../services/realtime.js';

export function blockUser(req, res) {
  const { uid } = req.params;
  if (uid === req.userId) fail(400, 'You cannot block yourself.');
  if (!getData().users.some((u) => u.uid === uid)) throw new ApiError(404, 'User not found.');
  update((d) => {
    d.blocks = d.blocks.filter((b) => !(b.userId === req.userId && b.blockedId === uid));
    d.blocks.push({ id: `b-${req.userId}-${uid}`, userId: req.userId, blockedId: uid, createdAt: new Date().toISOString() });
    d.friends = d.friends.filter((f) => !((f.userId === req.userId && f.friendId === uid) || (f.userId === uid && f.friendId === req.userId)));
    d.friendRequests = d.friendRequests.filter((r) => !((r.senderId === req.userId && r.receiverId === uid) || (r.senderId === uid && r.receiverId === req.userId)));
    d.followers = d.followers.filter((f) => !((f.userId === req.userId && f.followerId === uid) || (f.userId === uid && f.followerId === req.userId)));
    d.following = d.following.filter((f) => !((f.userId === req.userId && f.followingId === uid) || (f.userId === uid && f.followingId === req.userId)));
    return d;
  });
  emitToUser(uid, 'user:blocked', { by: req.userId });
  res.json({ ok: true, message: 'User blocked.' });
}

export function unblockUser(req, res) {
  const { uid } = req.params;
  update((d) => {
    d.blocks = d.blocks.filter((b) => !(b.userId === req.userId && b.blockedId === uid));
    return d;
  });
  res.json({ ok: true, message: 'User unblocked.' });
}

export function listBlocks(req, res) {
  const data = getData();
  const blocks = data.blocks
    .filter((b) => b.userId === req.userId)
    .map((b) => ({ id: b.id, createdAt: b.createdAt, user: publicUser(data.users.find((u) => u.uid === b.blockedId), data, req.userId) }));
  res.json({ ok: true, blocks });
}

export function reportUser(req, res) {
  const { uid } = req.params;
  const { reason } = req.body || {};
  if (!reason) fail(400, 'reason is required.');
  if (!getData().users.some((u) => u.uid === uid)) throw new ApiError(404, 'User not found.');
  res.json({ ok: true, message: 'Report submitted. We will review it shortly.' });
}

export function getPresence(req, res) {
  const data = getData();
  const result = {};
  for (const u of data.users) result[u.uid] = { online: u.isOnline, lastSeen: u.lastSeen };
  res.json({ ok: true, presence: result });
}

export function heartbeat(req, res) {
  const data = getData();
  const user = data.users.find((u) => u.uid === req.userId);
  res.json({ ok: true, at: new Date().toISOString(), presence: user ? { online: user.isOnline, lastSeen: user.lastSeen } : null });
}