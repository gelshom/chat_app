import Avatar from '../components/common/Avatar';
import { useFriends } from '../hooks/useFriends';
import { removeFriend } from '../services/friendService';
import { createDirectChat } from '../services/chatService';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function Friends() {
  const { friends, loading } = useFriends();
  const { user } = useAuth();
  const go = useNavigate();
  const [error, setError] = useState('');

  const open = async (friend) => {
    try {
      const id = await createDirectChat(user, friend);
      go('/chat/' + id);
    } catch (e) {
      setError(e.message || 'Failed to open chat');
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-6 md:p-9">
      <p className="text-sm font-medium text-brand">Your circle</p>
      <h1 className="mt-1 text-3xl font-bold">Friends</h1>
      <p className="mt-2 text-slate-500">The people you enjoy talking with most.</p>
      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-sm text-slate-400">Loading friends...</p>
        ) : friends.length ? friends.map(({ friend }) => {
          if (!friend) return null;
          return (
            <article className="card p-5" key={friend.uid}>
              <div className="flex items-center gap-4">
                <Avatar name={friend.username || friend.displayName || 'Friend'} src={friend.photoURL || ''} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-bold">{friend.displayName || friend.username || 'Friend'}</h2>
                  <p className="text-sm text-slate-500">{friend.isOnline ? 'Active now' : 'Offline'}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => open(friend)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand/10 py-2.5 text-sm font-semibold text-brand hover:bg-brand/20 transition">Message</button>
                <button onClick={() => removeFriend(user, friend)} className="icon-btn bg-red-50 text-red-500 hover:bg-red-100 transition">Remove</button>
              </div>
            </article>
          );
        }) : (
          <div className="card col-span-full p-6 text-center">
            <p className="text-sm text-slate-500">No friends yet.</p>
            <p className="mt-1 text-xs text-slate-400">Search for people and send a friend request to start connecting.</p>
          </div>
        )}
      </div>
    </div>
  );
}
