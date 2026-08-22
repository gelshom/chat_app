import { useAuth } from '../hooks/useAuth';
import { subscribeIncomingRequests, acceptFriendRequest, declineFriendRequest } from '../services/friendService';
import { createNotification } from '../services/notificationService';
import { useState, useEffect } from 'react';
import Avatar from '../components/common/Avatar';

export default function FriendRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    if (!user) return;
    return subscribeIncomingRequests(user.uid, setRequests);
  }, [user]);

  const action = async (fn, r) => {
    await fn(r, user);
  };

  return (
    <div className="mx-auto max-w-3xl p-6 md:p-9">
      <p className="text-sm font-medium text-brand">Grow your network</p>
      <h1 className="mt-1 text-3xl font-bold">Friend requests</h1>
      <div className="card mt-7 divide-y">
        {requests.length ? requests.map((r) => (
          <div className="flex items-center gap-4 p-5" key={r.id}>
            <Avatar name={r.from.username} src={r.from.photoURL} size="lg" />
            <div className="flex-1">
              <h2 className="font-semibold">{r.from.username}</h2>
              <p className="text-sm text-slate-500">{r.from.bio || 'Wants to connect'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => action(acceptFriendRequest, r)} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">Accept</button>
              <button onClick={() => action((x) => declineFriendRequest(x.id), r)} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold dark:bg-white/10">Decline</button>
            </div>
          </div>
        )) : <p className="px-4 py-10 text-center text-sm text-slate-400">No pending requests</p>}
      </div>
    </div>
  );
}
