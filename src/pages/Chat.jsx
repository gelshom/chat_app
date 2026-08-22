import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ConversationList from '../components/chat/ConversationList';
import ChatWindow from '../components/chat/ChatWindow';
import { getChats } from '../services/chatService';
import { useAuth } from '../hooks/useAuth';

export default function Chat() {
  const { chatId } = useParams();
  const { user } = useAuth();
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!user) return;
    getChats(user.uid).then((data) => {
      const found = data.find((c) => c.chatId === chatId);
      setActive(found || data[0] || null);
    });
  }, [user, chatId]);

  return (
    <div className="flex h-full">
      <div className="hidden w-[330px] shrink-0 md:block">
        <ConversationList active={active} onSelect={setActive} />
      </div>
      <ChatWindow chat={active} />
    </div>
  );
}
