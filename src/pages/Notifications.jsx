import { useAuth } from '../hooks/useAuth';
import { readNotification, deleteNotification, markAllNotificationsRead, subscribeNotifications } from '../services/notificationService';
import { useState, useEffect } from 'react';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    return subscribeNotifications(user.uid, setNotifications);
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl p-6 md:p-9">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-medium text-brand">Stay in the loop</p>
          <h1 className="mt-1 text-3xl font-bold">Notifications</h1>
        </div>
        <button onClick={() => markAllNotificationsRead(user.uid)} className="text-sm font-semibold text-brand">Mark all read</button>
      </div>
      <div className="card mt-7 divide-y">
        {notifications.length ? notifications.map((n) => (
          <article onClick={() => readNotification(n.id)} key={n.id} className={`flex cursor-pointer items-start gap-3 p-5 ${!n.read ? 'bg-brand/[.04]' : ''}`}>
            <span className="mt-1 h-2.5 w-2.5 rounded-full bg-brand" />
            <div className="flex-1">
              <h2 className="text-sm font-bold">{n.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{n.body}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }} className="text-xs font-semibold text-red-500">Delete</button>
          </article>
        )) : <p className="px-4 py-10 text-center text-sm text-slate-400">All caught up</p>}
      </div>
    </div>
  );
}
