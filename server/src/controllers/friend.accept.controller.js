import { getData, update, genId, now } from '../services/store.js';
import { ApiError } from '../middleware/error.js';
import { publicUser } from '../utils/public.js';
import { emitToUser, emitToChat } from '../services/realtime.js';
import { createDirectChat } from '../services/chat.service.js';
import { notifyUser } from '../services/notify.service.js';

export async function acceptFriendRequest(req, res) {
  const { requestId } = req.params;
  const data = getData();
  const request = data.friendRequests.find(
    (r) => r.id === requestId && r.receiverId === req.userId && r.status === 'pending'
  );
  if (!request) throw new ApiError(404, 'Request not found.');

  const me = data.users.find((u) => u.uid === req.userId);
  const sender = data.users.find((u) => u.uid === request.senderId);

  update((d) => {
    d.friendRequests = d.friendRequests.filter((r) => r.id !== requestId);
    d.friends.push({ id: genId('f'), userId: req.userId, friendId: request.senderId, createdAt: now() });
    d.friends.push({ id: genId('f'), userId: request.senderId, friendId: req.userId, createdAt: now() });
    return d;
  });

  // Auto-open a direct chat; backend chat id is the same canonical key.
  const chatId = createDirectChat(req.userId, request.senderId);

  notifyUser(request.senderId, {
    title: 'Request accepted',
    body: `${me.username} accepted your friend request`,
    actorId: req.userId,
    type: 'friend_accept',
  });

  const fresh = getData();
  const friend = publicUser(sender, fresh, req.userId);
  emitToUser(request.senderId, 'friend:added', { user: publicUser(me, fresh, request.senderId) });
  emitToChat(chatId, 'chat:created', { chatId });
  res.json({ ok: true, message: 'Friend request accepted.', friend, chatId });
}