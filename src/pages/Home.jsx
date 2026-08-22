import { useState } from 'react';
import { ArrowUpRight, Search, Plus } from 'lucide-react';
import Avatar from '../components/common/Avatar';
import { useNavigate } from 'react-router-dom';
import { getChats } from '../services/chatService';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  const go = useNavigate();
  const { user } = useAuth();
  const [chats, setChats] = useState([]);

  useState(() => {
    if (user) getChats(user.uid).then(setChats);
  }, [user]);

  return (
    <div className="mx-auto max-w-6xl p-5 md:p-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-brand to-violet-600 p-7 text-white shadow-glow md:p-9">
        <div className="relative z-10 max-w-lg">
          <p className="mb-2 text-sm font-medium text-indigo-100">Thursday, August 20</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Good morning! <span className="inline-block animate-float">👋</span></h1>
          <p className="mt-3 text-sm leading-6 text-indigo-100">You have {chats.length} conversations. Let's catch up.</p>
          <button onClick={() => go('/search')} className="mt-5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-indigo-50">Find people <ArrowUpRight className="ml-1 inline" size={15} /></button>
        </div>
        <div className="absolute -right-10 -top-12 h-56 w-56 rounded-full border-[28px] border-white/10" />
      </section>
      <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_310px]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent conversations</h2>
            <button onClick={() => go('/search')} className="text-sm font-semibold text-brand">See all</button>
          </div>
          <div className="card overflow-hidden">
            {chats.length ? chats.map((c) => (
              <button onClick={() => go('/chat/' + c.chatId)} key={c.chatId} className="flex w-full items-center gap-3 border-b p-4 text-left last:border-0 hover:bg-brand/[.03]">
                <Avatar name={c.title || 'Chat'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{c.title || 'Chat'}</p>
                  <p className="truncate text-xs text-slate-500">{c.lastMessage || 'Start a conversation'}</p>
                </div>
              </button>
            )) : <p className="px-4 py-10 text-center text-sm text-slate-400">No conversations yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
