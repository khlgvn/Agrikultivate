import { useState, useEffect } from 'react';
import { Search, MoreVertical, Send, Image as ImageIcon, Smile, ArrowLeft, Loader2 } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';

interface Contact {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
}

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
  created_at: string;
}

interface MessagesViewProps {
  onBack?: () => void;
  userType: 'buyer' | 'seller';
}

export function MessagesView({ onBack, userType }: MessagesViewProps) {
  const { userId } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch users we've chatted with
  const fetchMessages = async () => {
    if (!userId) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:users!messages_sender_id_fkey(id, name, profile_picture), receiver:users!messages_receiver_id_fkey(id, name, profile_picture)')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: true });

    if (!error && data) {
      const groupedMessages: Record<string, Message[]> = {};
      const contactsMap: Record<string, Contact> = {};

      data.forEach((msg: any) => {
        const isMe = msg.sender_id === userId;
        const otherUser = isMe ? msg.receiver : msg.sender;
        const contactId = otherUser.id;

        if (!groupedMessages[contactId]) groupedMessages[contactId] = [];
        groupedMessages[contactId].push({
          id: msg.id,
          text: msg.content,
          sender: isMe ? 'me' : 'them',
          time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          created_at: msg.created_at
        });

        // Update contact last message
        contactsMap[contactId] = {
          id: contactId,
          name: otherUser.name || 'Unknown',
          avatar: otherUser.profile_picture || '',
          lastMessage: msg.content,
          time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unread: !isMe && !msg.is_read ? (contactsMap[contactId]?.unread || 0) + 1 : (contactsMap[contactId]?.unread || 0),
          online: false // Realtime presence could be added later
        };
      });

      setMessages(groupedMessages);
      setContacts(Object.values(contactsMap).sort((a, b) => new Date(messages[b.id]?.slice(-1)[0]?.created_at).getTime() - new Date(messages[a.id]?.slice(-1)[0]?.created_at).getTime()));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMessages();

    // Subscribe to incoming messages
    const channel = supabase
      .channel('messages_channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        const newMsg = payload.new;
        if (newMsg.sender_id === userId || newMsg.receiver_id === userId) {
          fetchMessages(); // Simple refresh to pick up joins
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const activeContact = contacts.find(c => c.id === activeContactId);
  const currentMessages = activeContactId ? (messages[activeContactId] || []) : [];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeContactId || !userId) return;

    const msgText = messageInput;
    setMessageInput('');

    // Optimistic UI update
    const optimisticMsg: Message = {
      id: Date.now().toString(),
      text: msgText,
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => ({
      ...prev,
      [activeContactId]: [...(prev[activeContactId] || []), optimisticMsg]
    }));

    await supabase.from('messages').insert({
      sender_id: userId,
      receiver_id: activeContactId,
      content: msgText
    });
  };

  if (loading && contacts.length === 0) {
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center bg-white rounded-3xl border border-gray-200 max-w-[1200px] mx-auto my-6">
        <Loader2 className="animate-spin text-[#4A7C59]" size={32} />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm max-w-[1200px] mx-auto my-6">
      
      {/* Left Sidebar - Contacts List */}
      <div className="w-[320px] bg-[#F9FAFB] border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3 mb-4">
            {onBack && (
              <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <ArrowLeft size={20} className="text-[#2C3E2E]" />
              </button>
            )}
            <h2 className="text-[#2C3E2E] text-xl font-bold">Messages</h2>
          </div>
          
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search messages..." 
              className="w-full bg-[#F5F1E8] border-none rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#4A7C59]/20"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.map((contact) => (
            <div 
              key={contact.id}
              onClick={() => setActiveContactId(contact.id)}
              className={`flex items-start gap-3 p-4 cursor-pointer transition-colors border-b border-gray-100 ${
                activeContactId === contact.id ? 'bg-[#E8F4E8]' : 'hover:bg-white'
              }`}
            >
              <div className="relative shrink-0">
                <Avatar className="w-12 h-12 border border-gray-200">
                  <AvatarImage src={contact.avatar} alt={contact.name} className="object-cover" />
                  <AvatarFallback className="bg-[#4A7C59] text-white text-sm font-bold">
                    {getInitials(contact.name)}
                  </AvatarFallback>
                </Avatar>
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[#2C3E2E] font-medium text-sm truncate pr-2">{contact.name}</h3>
                  <span className="text-xs text-gray-500 shrink-0">{contact.time}</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className={`text-sm truncate ${contact.unread > 0 ? 'text-[#2C3E2E] font-medium' : 'text-gray-500'}`}>
                    {contact.lastMessage}
                  </p>
                  {contact.unread > 0 && (
                    <span className="bg-[#4A7C59] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {contacts.length === 0 && (
            <div className="p-8 text-center text-gray-500 text-sm">
              No conversations yet. Chat with a seller from their product page!
            </div>
          )}
        </div>
      </div>

      {/* Right Area - Chat Window */}
      {activeContact ? (
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="h-[72px] px-6 border-b border-gray-200 flex items-center justify-between shrink-0 bg-white">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10 border border-gray-200">
                <AvatarImage src={activeContact.avatar} alt={activeContact.name} className="object-cover" />
                <AvatarFallback className="bg-[#4A7C59] text-white text-xs font-bold">
                  {getInitials(activeContact.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-[#2C3E2E] font-bold">{activeContact.name}</h3>
                <p className="text-xs text-green-600 font-medium">{activeContact.online ? 'Online' : 'Offline'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
                <MoreVertical size={20} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAF8] flex flex-col gap-4">
            {currentMessages.map((msg, index) => {
              const isMe = msg.sender === 'me';
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] rounded-2xl px-5 py-3 ${
                    isMe 
                      ? 'bg-[#4A7C59] text-white rounded-tr-sm' 
                      : 'bg-white border border-gray-200 text-[#2C3E2E] rounded-tl-sm shadow-sm'
                  }`}>
                    <p className="text-[15px] leading-relaxed">{msg.text}</p>
                    <p className={`text-[11px] mt-1 text-right ${isMe ? 'text-white/80' : 'text-gray-400'}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-200">
            <form onSubmit={handleSendMessage} className="flex items-end gap-2">
              <div className="flex gap-2 pb-2">
                <button type="button" className="p-2 text-gray-400 hover:text-[#4A7C59] hover:bg-[#F5F1E8] rounded-full transition-colors">
                  <ImageIcon size={20} />
                </button>
                <button type="button" className="p-2 text-gray-400 hover:text-[#4A7C59] hover:bg-[#F5F1E8] rounded-full transition-colors">
                  <Smile size={20} />
                </button>
              </div>
              <div className="flex-1 bg-[#F9FAFB] border border-gray-200 rounded-2xl overflow-hidden focus-within:border-[#4A7C59] focus-within:ring-1 focus-within:ring-[#4A7C59] transition-all">
                <textarea
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="w-full max-h-[120px] min-h-[44px] bg-transparent border-none px-4 py-3 outline-none resize-none text-[15px] text-[#2C3E2E]"
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                />
              </div>
              <button 
                type="submit"
                disabled={!messageInput.trim()}
                className="w-12 h-12 bg-[#4A7C59] text-white rounded-full flex items-center justify-center hover:bg-[#7FB069] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 shadow-sm"
              >
                <Send size={18} className="ml-1" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAF8]">
          <div className="w-20 h-20 bg-[#E8F4E8] rounded-full flex items-center justify-center mb-4">
            <Send size={32} className="text-[#4A7C59] ml-2" />
          </div>
          <h3 className="text-[#2C3E2E] text-xl font-bold mb-2">Your Messages</h3>
          <p className="text-gray-500 text-sm">Select a conversation to start chatting</p>
        </div>
      )}
    </div>
  );
}
