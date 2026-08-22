import { useEffect, useRef, useState } from 'react';
import { Paperclip, Smile, Send, Phone, Video, MoreVertical, CheckCheck, Image as ImageIcon, X, ArrowLeft } from 'lucide-react';
import Avatar from '../common/Avatar';
import { formatMessageTime } from '../../utils/formatDate';
import { useAuth } from '../../hooks/useAuth';
import { getMessages, sendMessageToChat } from '../../services/chatService';

export default function ChatWindow({ chat, onBack }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottom = useRef();

  useEffect(() => {
    if (!chat) return;
    getMessages(chat.chatId).then(setMessages);
    setText('');
  }, [chat]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    const msg = await sendMessageToChat(chat.chatId, text.trim(), user.uid);
    setMessages((m) => [...m, msg]);
    setText('');
  };

  if (!chat) return (
    <div className="grid flex-1 place-items-center bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-[#151329] dark:to-[#1d1733]">
      <div className="text-center">
        <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-3xl bg-brand/10 text-3xl">💬</div>
        <h2 className="font-bold">Your conversations live here</h2>
        <p className="mt-1 text-sm text-slate-500">Choose a chat to start messaging.</p>
      </div>
    </div>
  );

  const other = chat.participants?.find((p) => p.uid !== user?.uid);
  const chatName = chat.title || other?.displayName || other?.username || 'Chat';
  const chatAvatar = other?.photoURL || '';
  const online = other?.isOnline;

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-[#fbfbff] dark:bg-[#141225]">
      <header className="flex items-center gap-3 border-b bg-white/70 px-4 py-3 backdrop-blur dark:bg-[#1a1830]/70">
        {onBack && <button onClick={onBack} className="icon-btn md:hidden"><ArrowLeft size={19} /></button>}
        <Avatar name={chatName} src={chatAvatar} online={online} />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{chatName}</h2>
          <p className="text-xs text-emerald-500">{online ? 'Active now' : 'Offline'}</p>
        </div>
        <button className="icon-btn"><Phone size={19} /></button>
        <button className="icon-btn"><Video size={19} /></button>
        <button className="icon-btn"><MoreVertical size={19} /></button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <p className="mb-5 text-center text-xs text-slate-400">Today</p>
        {messages.map((m) => {
          const mine = m.senderId === user.uid;
          return (
            <div key={m.id} className={`mb-4 flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${mine ? 'bg-brand text-white rounded-br-sm' : 'bg-white dark:bg-white/10 rounded-bl-sm'}`}>
                <p className="text-sm whitespace-pre-wrap break-words">{m.text}</p>
                <div className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${mine ? 'text-white/70' : 'text-slate-400'}`}>
                  {formatMessageTime(m.createdAt || m.timestamp)}
                  {mine && <CheckCheck size={12} />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <div className="border-t bg-white/70 px-4 py-3 backdrop-blur dark:bg-[#1a1830]/70">
        <div className="flex items-center gap-2">
          <button className="icon-btn text-slate-500"><Paperclip size={19} /></button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none dark:bg-white/5"
            placeholder="Type a message..."
          />
          <button className="icon-btn text-slate-500"><Smile size={19} /></button>
          <button onClick={send} className="rounded-xl bg-brand p-2.5 text-white hover:brightness-110 transition"><Send size={18} /></button>
        </div>
      </div>
    </section>
  );
}
