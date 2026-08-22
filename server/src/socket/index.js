import { getData, update, now } from '../services/store.js';
import { verifyAccessToken } from '../services/token.service.js';
import { roomForUser, roomForChat } from '../services/realtime.js';
import { notifyUser } from '../services/notify.service.js';

export function initSockets(io) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required.'));
      const payload = verifyAccessToken(token);
      const user = getData().users.find((u) => u.uid === payload.sub);
      if (!user) return next(new Error('Account no longer exists.'));
      socket.user = user;
      socket.userId = user.uid;
      next();
    } catch (err) {
      next(new Error('Invalid token.'));
    }
  });

  io.on('connection', (socket) => {
    const uid = socket.userId;
    try {
      update((d) => {
        const u = d.users.find((x) => x.uid === uid);
        if (u) { u.isOnline = true; u.lastSeen = now(); }
        return d;
      });
    } catch (err) {
      console.error('[socket] presence update failed', err);
    }
    socket.join(roomForUser(uid));
    joinUserChats(socket, uid);

    const data = getData();
    const contacts = userIdsOfContacts(data, uid);
    contacts.forEach((c) => io.to(roomForUser(c)).emit('presence', { uid, online: true, lastSeen: null }));

    socket.on('chat:join', (chatId) => {
      const chat = getData().chats.find((c) => c.chatId === chatId);
      if (chat && chat.participants.some((p) => p.uid === uid)) socket.join(roomForChat(chatId));
    });
    socket.on('chat:leave', (chatId) => socket.leave(roomForChat(chatId)));

    socket.on('message:send', (payload, ack) => handleMessageSend(socket, io, payload, ack));
    socket.on('message:delivered', (chatId) => handleMark(socket, io, chatId, 'delivered'));
    socket.on('message:read', (chatId) => handleMark(socket, io, chatId, 'read'));
    socket.on('typing', (chatId) => io.to(roomForChat(chatId)).emit('typing', { chatId, uid, isTyping: true }));
    socket.on('typing:stop', (chatId) => io.to(roomForChat(chatId)).emit('typing', { chatId, uid, isTyping: false }));
    socket.on('presence:update', (online) => handlePresence(socket, io, uid, contacts, online));
    socket.on('disconnect', () => handleDisconnect(socket, io, uid, contacts));
  });
}

function joinUserChats(socket, uid) {
  const chats = getData().chats.filter((c) => c.participants.some((p) => p.uid === uid));
  chats.forEach((c) => socket.join(roomForChat(c.chatId)));
}

function userIdsOfContacts(data, uid) {
  const set = new Set();
  data.friends.forEach((f) => {
    if (f.userId === uid) set.add(f.friendId);
    if (f.friendId === uid) set.add(f.userId);
  });
  data.followers.forEach((f) => {
    if (f.userId === uid) set.add(f.followerId);
    if (f.followerId === uid) set.add(f.userId);
  });
  return [...set];
}

function handleMessageSend(socket, io, payload, ack) {
  try {
    const uid = socket.userId;
    const { chatId, text, type = 'text', image, file, voice, replyTo } = payload || {};
    const chat = getData().chats.find((c) => c.chatId === chatId);
    if (!chat || !chat.participants.some((p) => p.uid === uid)) {
      if (typeof ack === 'function') ack({ ok: false, message: 'Chat not found or you are not a member.' });
      return;
    }
    const message = {
      id: `msg-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`,
      chatId,
      senderId: uid,
      type,
      text: text || '',
      image: image || null,
      file: file || null,
      voice: voice || null,
      replyTo: replyTo || null,
      reactions: [],
      readBy: [uid],
      deliveredTo: [uid],
      edited: false,
      deletedForMe: false,
      deletedForEveryone: false,
      createdAt: new Date().toISOString(),
    };
    update((d) => {
      d.messages.push(message);
      const c = d.chats.find((x) => x.chatId === chatId);
      if (c) { c.lastMessage = text || (file?.name || (image ? 'Attachment' : '')); c.lastSenderId = uid; c.updatedAt = now(); }
      return d;
    });
    io.to(roomForChat(chatId)).emit('message:new', message);

    const senderName = getData().users.find((u) => u.uid === uid)?.username || 'Someone';
    chat.participants.forEach((p) => {
      if (p.uid === uid) return;
      const settings = getData().settings[p.uid] || {};
      const muted = (chat.mutedBy || []).includes(p.uid);
      if (!muted && settings.notifyMessages !== false && chat.type !== 'group') {
        notifyUser(p.uid, {
          title: 'New message',
          body: `From ${senderName}: ${String(text || '').slice(0, 60) || 'An attachment'}`,
          actorId: uid,
          type: 'message',
        });
      }
    });
    if (typeof ack === 'function') ack({ ok: true, message });
  } catch (err) {
    console.error('[socket] message:send failed', err);
    if (typeof ack === 'function') ack({ ok: false, message: 'Failed to send message.' });
  }
}

function handleMark(socket, io, chatId, kind) {
  try {
    const uid = socket.userId;
    update((d) => {
      const c = d.chats.find((x) => x.chatId === chatId);
      if (!c || !c.participants.some((p) => p.uid === uid)) return d;
      d.messages.forEach((m) => {
        if (m.chatId !== chatId || m.senderId === uid) return;
        const list = kind === 'read' ? m.readBy : m.deliveredTo;
        if (!list.includes(uid)) list.push(uid);
      });
      return d;
    });
    io.to(roomForChat(chatId)).emit(`message:${kind}`, { chatId, uid });
  } catch (err) {
    console.error('[socket] message:mark failed', err);
  }
}

function handlePresence(socket, io, uid, contacts, online) {
  try {
    const lastSeen = online ? null : now();
    update((d) => {
      const u = d.users.find((x) => x.uid === uid);
      if (u) { u.isOnline = !!online; if (!online) u.lastSeen = lastSeen; }
      return d;
    });
    contacts.forEach((c) => io.to(roomForUser(c)).emit('presence', { uid, online: !!online, lastSeen }));
  } catch (err) {
    console.error('[socket] presence:update failed', err);
  }
}

function handleDisconnect(socket, io, uid, contacts) {
  try {
    const lastSeen = now();
    update((d) => {
      const u = d.users.find((x) => x.uid === uid);
      if (u) { u.isOnline = false; u.lastSeen = lastSeen; }
      return d;
    });
    contacts.forEach((c) => io.to(roomForUser(c)).emit('presence', { uid, online: false, lastSeen }));
  } catch (err) {
    console.error('[socket] disconnect handler failed', err);
  }
}