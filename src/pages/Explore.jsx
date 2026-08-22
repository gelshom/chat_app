import { useState, useEffect } from 'react';
import { Search, UserPlus, Check } from 'lucide-react';
import Avatar from '../components/common/Avatar';
import { searchUsers } from '../services/userService';
import { relationship, sendFriendRequest } from '../services/friendService';
import { useAuth } from '../hooks/useAuth';

export default function Explore() {
  const { user } = useAuth();
  const [term, setTerm] = useState('');
  const [people, setPeople] = useState([]);
  const [states, setStates] = useState({});

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!term.trim()) return setPeople([]);
      const results = await searchUsers(term, user.uid);
      setPeople(results);
      const entries = await Promise.all(results.map(async (p) => [p.uid, await relationship(user.uid, p.uid)]));
      setStates(Object.fromEntries(entries));
    }, 250);
    return () => clearTimeout(t);
  }, [term, user]);

  const add = async (person) => {
    await sendFriendRequest(user, person);
    setStates((s) => ({ ...s, [person.uid]: 'pending' }));
  };

  return (
    <div className="mx-auto max-w-5xl p-6 md:p-9">
      <p className="text-sm font-medium text-brand">Discover people</p>
      <h1 className="mt-1 text-3xl font-bold">Find people</h1>
      <div className="relative mt-6 max-w-xl">
        <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
        <input value={term} onChange={(e) => setTerm(e.target.value)} className="field pl-11" placeholder="Search by username" />
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => {
          const status = states[p.uid];
          return (
            <div className="card flex items-center gap-3 p-4" key={p.uid}>
              <Avatar name={p.username} src={p.photoURL} size="lg" online={p.isOnline} />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{p.username}</h2>
                <p className="truncate text-xs text-slate-500">{p.bio || 'No bio yet'}</p>
              </div>
              <button disabled={status !== 'none'} onClick={() => add(p)} className="rounded-xl bg-brand/10 px-3 py-2 text-xs font-semibold text-brand disabled:opacity-70">
                {status === 'friends' ? <><Check className="mr-1 inline" size={14} />Friends</> : status === 'pending' ? 'Pending' : <><UserPlus className="mr-1 inline" size={14} />Add</>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
