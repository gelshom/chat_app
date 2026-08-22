import { update } from '../services/store.js';
import { requireMember } from './message.controller.js';

export function togglePin(req, res) {
  const { chatId } = req.params;
  const { pinned } = req.body || {};
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    c.pinnedBy = pinned ? [...new Set([...c.pinnedBy, req.userId])] : c.pinnedBy.filter((uid) => uid !== req.userId);
    chat = c;
    return d;
  });
  res.json({ ok: true, pinned: chat.pinnedBy.includes(req.userId) });
}

export function toggleMute(req, res) {
  const { chatId } = req.params;
  const { muted } = req.body || {};
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    c.mutedBy = muted ? [...new Set([...c.mutedBy, req.userId])] : c.mutedBy.filter((uid) => uid !== req.userId);
    chat = c;
    return d;
  });
  res.json({ ok: true, muted: chat.mutedBy.includes(req.userId) });
}

export function toggleArchive(req, res) {
  const { chatId } = req.params;
  const { archived } = req.body || {};
  let chat = null;
  update((d) => {
    const c = d.chats.find((x) => x.chatId === chatId);
    requireMember(c, req.userId, 'chat');
    c.archivedBy = archived ? [...new Set([...c.archivedBy, req.userId])] : c.archivedBy.filter((uid) => uid !== req.userId);
    chat = c;
    return d;
  });
  res.json({ ok: true, archived: chat.archivedBy.includes(req.userId) });
}