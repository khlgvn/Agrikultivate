import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '../utils/supabase';
import { useAuth } from './AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Contact {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  lastMessageTime: string; // ISO string for sorting
  timeFormatted: string;   // display-formatted
  unread: number;
  online: boolean;
}

export interface Message {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
  created_at: string;
  isPending?: boolean; // optimistic
}

export interface ProductContext {
  productId: string;
  productName: string;
  productImage?: string;
  productPrice?: number;
}

interface ChatContextType {
  // UI state
  isOverlayOpen: boolean;
  activeContactId: string | null;
  activeProductContext: ProductContext | null;
  toggleOverlay: () => void;
  openChat: (contactId: string, productContext?: ProductContext) => void;
  closeOverlay: () => void;
  clearActiveContact: () => void;

  // Data
  contacts: Contact[];
  messages: Record<string, Message[]>;
  loading: boolean;

  // Actions
  sendMessage: (contactId: string, text: string) => Promise<void>;
  markRead: (contactId: string) => void;
  deleteChat: (contactId: string) => Promise<boolean>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────
export function ChatProvider({ children }: { children: ReactNode }) {
  const { userId, isAuthenticated } = useAuth();

  // UI state
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [activeProductContext, setActiveProductContext] = useState<ProductContext | null>(null);

  // Chat data
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [loading, setLoading] = useState(false);

  // ─── Data fetching ──────────────────────────────────────────────────────────
  const fetchMessages = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('messages')
      .select(
        '*, sender:users!messages_sender_id_fkey(id, name, profile_picture), receiver:users!messages_receiver_id_fkey(id, name, profile_picture)'
      )
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('[ChatContext] fetchMessages error:', error.message);
      setLoading(false);
      return;
    }

    if (!data) { setLoading(false); return; }

    const groupedMessages: Record<string, Message[]> = {};
    const contactsMap: Record<string, Contact> = {};

    data.forEach((msg: any) => {
      const isMe = msg.sender_id === userId;
      const otherUser = isMe ? msg.receiver : msg.sender;
      if (!otherUser) return; // guard against orphaned messages

      const contactId = otherUser.id;

      if (!groupedMessages[contactId]) groupedMessages[contactId] = [];
      groupedMessages[contactId].push({
        id: msg.id,
        text: msg.content,
        sender: isMe ? 'me' : 'them',
        time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        created_at: msg.created_at,
      });

      const prevUnread = contactsMap[contactId]?.unread ?? 0;
      contactsMap[contactId] = {
        id: contactId,
        name: otherUser.name || 'Unknown',
        avatar: otherUser.profile_picture || '',
        lastMessage: msg.content,
        lastMessageTime: msg.created_at,
        timeFormatted: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        unread: !isMe && !msg.is_read ? prevUnread + 1 : prevUnread,
        online: false,
      };
    });

    setMessages(groupedMessages);
    setContacts(
      Object.values(contactsMap).sort(
        (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
      )
    );
    setLoading(false);
  }, [userId]);

  // ─── Realtime subscription ──────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setContacts([]);
      setMessages({});
      return;
    }

    fetchMessages();

    const channelName = `messages:${userId}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new as { sender_id: string; receiver_id: string };
          if (newMsg.sender_id === userId || newMsg.receiver_id === userId) {
            fetchMessages();
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updMsg = payload.new as { sender_id: string; receiver_id: string };
          if (updMsg.sender_id === userId || updMsg.receiver_id === userId) {
            fetchMessages();
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('[ChatContext] Realtime connected:', channelName);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, isAuthenticated, fetchMessages]);

  // ─── Actions ────────────────────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (contactId: string, text: string) => {
      if (!text.trim() || !contactId || !userId) return;

      const optimisticId = `opt-${Date.now()}`;
      const optimisticMsg: Message = {
        id: optimisticId,
        text,
        sender: 'me',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        created_at: new Date().toISOString(),
        isPending: true,
      };

      // Optimistic UI
      setMessages((prev) => ({
        ...prev,
        [contactId]: [...(prev[contactId] || []), optimisticMsg],
      }));

      const { error } = await supabase.from('messages').insert({
        sender_id: userId,
        receiver_id: contactId,
        content: text,
      });

      if (error) {
        console.error('[ChatContext] sendMessage error:', error.message);
        // Remove optimistic message on failure
        setMessages((prev) => ({
          ...prev,
          [contactId]: (prev[contactId] || []).filter((m) => m.id !== optimisticId),
        }));
      }
      // The realtime INSERT event will trigger a full refresh, replacing the optimistic msg
    },
    [userId]
  );

  const markRead = useCallback(
    async (contactId: string) => {
      if (!userId) return;
      // Mark all received messages from this contact as read
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('receiver_id', userId)
        .eq('sender_id', contactId)
        .eq('is_read', false);

      // Optimistically clear unread count
      setContacts((prev) =>
        prev.map((c) => (c.id === contactId ? { ...c, unread: 0 } : c))
      );
    },
    [userId]
  );

  const deleteChat = useCallback(
    async (contactId: string) => {
      if (!userId) return false;
      const { error } = await supabase
        .from('messages')
        .delete()
        .or(`and(sender_id.eq.${userId},receiver_id.eq.${contactId}),and(sender_id.eq.${contactId},receiver_id.eq.${userId})`);

      if (error) {
        console.error('[ChatContext] deleteChat error:', error.message);
        return false;
      }

      setMessages((prev) => {
        const { [contactId]: _removed, ...rest } = prev;
        return rest;
      });
      setContacts((prev) => prev.filter((c) => c.id !== contactId));
      if (activeContactId === contactId) {
        setActiveContactId(null);
      }
      return true;
    },
    [userId, activeContactId]
  );

  // ─── UI handlers ────────────────────────────────────────────────────────────
  const toggleOverlay = () => setIsOverlayOpen((prev) => !prev);

  const openChat = (contactId: string, productContext?: ProductContext) => {
    setActiveContactId(contactId);
    setActiveProductContext(productContext || null);
    setIsOverlayOpen(true);
    if (contactId) {
      markRead(contactId);
      
      setContacts(prev => {
        if (prev.some(c => c.id === contactId)) return prev;
        
        // Fetch user profile asynchronously
        supabase.from('users').select('name, profile_picture').eq('id', contactId).single()
          .then(({data, error}) => {
            if (data && !error) {
              setContacts(current => current.map(c => c.id === contactId ? {
                ...c,
                name: data.name || 'Unknown',
                avatar: data.profile_picture || ''
              } : c));
            }
          });

        // Add temporary placeholder
        return [{
          id: contactId,
          name: 'Loading...',
          avatar: '',
          lastMessage: '',
          lastMessageTime: new Date().toISOString(),
          timeFormatted: '',
          unread: 0,
          online: false
        }, ...prev];
      });
    }
  };

  const clearActiveContact = () => setActiveContactId(null);

  const closeOverlay = () => {
    setIsOverlayOpen(false);
    setActiveContactId(null);
    setActiveProductContext(null);
  };

  return (
    <ChatContext.Provider
      value={{
        isOverlayOpen,
        activeContactId,
        activeProductContext,
        toggleOverlay,
        openChat,
        closeOverlay,
        clearActiveContact,
        contacts,
        messages,
        loading,
        sendMessage,
        markRead,
        deleteChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useChatState() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatState must be used within a ChatProvider');
  }
  return context;
}
