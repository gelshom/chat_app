import { useEffect, useState } from 'react';
import { subscribeFriends } from '../services/friendService';
import { useAuth } from './useAuth';

export function useFriends() {
  const { user, demo } = useAuth();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || demo) {
      setLoading(false);
      return;
    }
    setLoading(true);
    return subscribeFriends(user.uid, (items) => {
      setFriends(items || []);
      setLoading(false);
    });
  }, [user, demo]);

  return { friends, loading };
}
