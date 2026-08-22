import { getData, update, now } from '../services/store.js';
import { ApiError } from '../middleware/error.js';
import { fail } from '../middleware/rateLimit.js';
import { emitToChat } from '../services/realtime.js';
import { participant } from '../services/chat.service.js';
import { notifyUser } from '../services/notify.service.js';
import { requireMember } from './message.controller.js';

const ROLES = ['owner', 'admin', 'member'];

export function addMembers(req, res) {
  const { chatId } = req.params;
  const { memberIds = [] } = req.body || {};
  if (!Array.isArray(memberIds) || !memberIds.length) fail(400, 'memberIds is required.');
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    if (c.type !== 'group') throw new ApiError(400, 'Only groups can have members added.');
    const me = c.participants.find((p) => p.uid === req.userId);
    if (me.role !== 'owner' && me.role !== 'admin') throw new ApiError(403, 'Only admins can add members.');
    const existing = new Set(c.participants.map((p) => p.uid));
    for (const uid of memberIds) {
      if (existing.has(uid)) continue;
      const user = d.users.find((u) => u.uid === uid);
      if (user) c.participants.push({ ...participant(user), role: 'member' });
    }
    c.updatedAt = now();
    chat = c;
    return d;
  });
  emitToChat(chatId, 'chat:members-added', { chatId, uids: memberIds });
  res.json({ ok: true, chat });
}

export function removeMember(req, res) {
  const { chatId, uid } = req.params;
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    if (c.type !== 'group') throw new ApiError(400, 'Only groups can have members removed.');
    const me = c.participants.find((p) => p.uid === req.userId);
    const target = c.participants.find((p) => p.uid === uid);
    if (!target) throw new ApiError(404, 'Member not found.');
    const canRemove =
      req.userId === uid || me.role === 'owner' || (me.role === 'admin' && target.role !== 'owner' && target.role !== 'admin');
    if (!canRemove) throw new ApiError(403, 'You cannot remove this member.');
    c.participants = c.participants.filter((p) => p.uid !== uid);
    c.updatedAt = now();
    chat = c;
    return d;
  });
  emitToChat(chatId, 'chat:members-removed', { chatId, uid });
  const actorName = getData().users.find((u) => u.uid === req.userId)?.username;
  if (uid !== req.userId) {
    notifyUser(uid, { title: 'Removed from group', body: `${actorName} removed you from the group.`, actorId: req.userId, type: 'group' });
  }
  res.json({ ok: true, chat });
}

export function setMemberRole(req, res) {
  const { chatId, uid } = req.params;
  const { role } = req.body || {};
  if (!ROLES.includes(role)) fail(400, 'role must be owner, admin or member.');
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    if (c.type !== 'group') throw new ApiError(400, 'Only groups have roles.');
    const me = c.participants.find((p) => p.uid === req.userId);
    const target = c.participants.find((p) => p.uid === uid);
    if (!target) throw new ApiError(404, 'Member not found.');
    if (me.role !== 'owner') throw new ApiError(403, 'Only the group owner can change roles.');
    target.role = role;
    c.updatedAt = now();
    chat = c;
    return d;
  });
  emitToChat(chatId, 'chat:role-changed', { chatId, uid, role });
  res.json({ ok: true, chat });
}

export function leaveGroup(req, res) {
  const { chatId } = req.params;
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    if (c.type !== 'group') throw new ApiError(400, 'You cannot leave a direct chat.');
    c.participants = c.participants.filter((p) => p.uid !== req.userId);
    c.archivedBy = c.archivedBy.filter((uid) => uid !== req.userId);
    if (!c.participants.some((p) => p.role === 'owner') && c.participants.length) {
      const next = c.participants.find((p) => p.role === 'admin') || c.participants[0];
      next.role = 'owner';
    }
    if (!c.participants.length) {
      d.chats = d.chats.filter((x) => x.chatId !== chatId);
      d.messages = d.messages.filter((m) => m.chatId !== chatId);
      chat = { chatId, deleted: true };
      return d;
    }
    c.updatedAt = now();
    chat = c;
    return d;
  });
  emitToChat(chatId, 'chat:members-removed', { chatId, uid: req.userId });
  res.json({ ok: true, chat });
}