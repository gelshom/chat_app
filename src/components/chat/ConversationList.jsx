import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import Avatar from '../common/Avatar';
import { getChats } from '../../services/chatService';
import { useAuth } from '../../hooks/useAuth';

export default function ConversationList({ active, onSelect }) {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!user) return;
    getChats(user.uid).then(setChats);
  }, [user]);

  const filtered = chats.filter((c) => {
    const name = (c.title || '').toLowerCase();
    const last = (c.lastMessage || '').toLowerCase();
    return name.includes(q.toLowerCase()) || last.includes(q.toLowerCase());
  });

  return (
    <div className="flex h-full w-full flex-col border-r bg-white/55 dark:bg-[#17152a]/60">
      <div className="flex items-center justify-between px-5 pb-3 pt-6">
        <h1 className="text-xl font-bold">Messages</h1>
      </div>
      <div className="relative mx-5 mb-4">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full rounded-xl bg-slate-100 py-2.5 pl-9 pr-3 text-sm outline-none dark:bg-white/5"
          placeholder="Search conversations..."
        />
      </div>
      <div className="flex-1 overflow-y-auto px-2">
        {filtered.length ? filtered.map((c) => {
          const isActive = active?.chatId === c.chatId;
          const other = c.participants?.find((p) => p.uid !== user?.uid);
          const name = c.title || other?.displayName || other?.username || other?.user?.displayName || other?.user?.username || 'Chat';
          const avatar = other?.photoURL || other?.user?.photoURL || '';
          const online = other?.isOnline ?? other?.user?.isOnline;
          return (
            <button
              onClick={() => onSelect(c)}
              key={c.chatId}
              className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${isActive ? 'bg-brand/10' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}
            >
              <Avatar name={name} src={avatar} online={online} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{name}</p>
                  <span className="text-[11px] text-slate-400">
                    {c.updatedAt ? new Date(c.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500">{c.lastMessage || 'Start a conversation'}</p>
              </div>
            </button>
          );
        }) : <p className="px-4 py-10 text-center text-sm text-slate-400">No conversations yet.</p>}
      </div>
    </div>
  );
}
