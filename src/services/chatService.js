import { generateChatId } from '../utils/generateChatId';
import { api } from './api';

export async function createDirectChat(me, other) {
  const chatId = generateChatId(me.uid, other.uid);
  try {
    const res = await api.post(`/chats/direct/${other.uid}`);
    return res.chat.chatId;
  } catch {
    return chatId;
  }
}

export async function getChats(me) {
  const res = await api.get('/chats');
  return res.chats;
}

export async function getMessages(chatId) {
  const res = await api.get(`/messages/${chatId}/messages`);
  return res.messages;
}

export async function sendMessageToChat(chatId, text, senderId) {
  const res = await api.post(`/messages/${chatId}/messages`, { text, senderId });
  return res.message;
}
