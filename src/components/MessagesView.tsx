import { useState, useRef, useEffect } from 'react';
import { Search, MoreVertical, Send, Smile, ArrowLeft, Loader2, CheckCheck, MessageCircle, BellOff, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { useChatState } from '../context/ChatContext';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from './ui/alert-dialog';

interface MessagesViewProps {
  onBack?: () => void;
  userType: 'buyer' | 'seller';
}

export function MessagesView({ onBack }: MessagesViewProps) {
  const { contacts, messages, loading, sendMessage, markRead, activeContactId, openChat, clearActiveContact, deleteChat } = useChatState();
  const [localActiveId, setLocalActiveId] = useState<string | null>(activeContactId);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [mutedContactIds, setMutedContactIds] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Sync with context (e.g. if opened from product page)
  useEffect(() => {
    if (activeContactId) setLocalActiveId(activeContactId);
  }, [activeContactId]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, localActiveId]);

  const handleSelectContact = (id: string) => {
    setLocalActiveId(id);
    openChat(id);
    markRead(id);
    setMessageInput('');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleBack = () => {
    setLocalActiveId(null);
    clearActiveContact();
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = messageInput.trim();
    if (!text || !localActiveId) return;
    sendMessage(localActiveId, text);
    setMessageInput('');
  };

  const toggleMute = (contactId: string) => {
    setMutedContactIds((prev) => {
      const next = new Set(prev);
      if (next.has(contactId)) {
        next.delete(contactId);
      } else {
        next.add(contactId);
      }
      return next;
    });
  };

  const handleConfirmDelete = async () => {
    if (!localActiveId) return;
    const didDelete = await deleteChat(localActiveId);
    if (didDelete) {
      setLocalActiveId(null);
      clearActiveContact();
      setMessageInput('');
    }
    setIsDeleteOpen(false);
  };

  const activeContact = contacts.find((c) => c.id === localActiveId);
  const currentMessages = localActiveId ? (messages[localActiveId] || []) : [];
  const isMuted = localActiveId ? mutedContactIds.has(localActiveId) : false;

  const filteredContacts = searchQuery
    ? contacts.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : contacts;

  if (loading && contacts.length === 0) {
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center bg-white rounded-3xl border border-gray-200 max-w-[1200px] mx-auto my-6 shadow-sm">
        <Loader2 className="animate-spin text-[#4A7C59]" size={32} />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm max-w-[1200px] mx-auto my-6">

      {/* ── Left Sidebar ── */}
      <div className="w-[300px] bg-[#F9FAFB] border-r border-gray-200 flex flex-col shrink-0">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3 mb-4">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Back"
              >
                <ArrowLeft size={18} className="text-[#2C3E2E]" />
              </button>
            )}
            <h2 className="text-[#2C3E2E] text-lg font-bold">Messages</h2>
            {contacts.reduce((s, c) => s + c.unread, 0) > 0 && (
              <span className="bg-[#4A7C59] text-white text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">
                {contacts.reduce((s, c) => s + c.unread, 0)}
              </span>
            )}
          </div>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className="w-full bg-[#F0F7F0] border border-transparent rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none
                         focus:border-[#4A7C59] focus:ring-1 focus:ring-[#4A7C59]/20 transition-all placeholder-[#9BAD9B]"
            />
          </div>
        </div>

        {/* Contacts */}
        <div className="flex-1 overflow-y-auto">
          {filteredContacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => handleSelectContact(contact.id)}
              className={`flex items-start gap-3 p-4 cursor-pointer transition-colors border-b border-gray-100 w-full text-left ${
                localActiveId === contact.id ? 'bg-[#E8F4E8]' : 'hover:bg-white'
              }`}
            >
              <div className="relative shrink-0">
                <Avatar className="w-11 h-11 border border-gray-200">
                  <AvatarImage src={contact.avatar} alt={contact.name} className="object-cover" />
                  <AvatarFallback className="bg-[#4A7C59] text-white text-sm font-bold">
                    {getInitials(contact.name)}
                  </AvatarFallback>
                </Avatar>
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`text-sm truncate pr-2 ${contact.unread > 0 ? 'text-[#2C3E2E] font-bold' : 'text-[#2C3E2E] font-medium'}`}>
                    {contact.name}
                  </h3>
                  <span className="text-[11px] text-gray-400 shrink-0">{contact.timeFormatted}</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className={`text-sm truncate ${contact.unread > 0 ? 'text-[#2C3E2E] font-medium' : 'text-gray-500'}`}>
                    {contact.lastMessage}
                  </p>
                  {contact.unread > 0 && (
                    <span className="bg-[#4A7C59] text-white text-[9px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shrink-0 ml-2">
                      {contact.unread > 9 ? '9+' : contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}

          {filteredContacts.length === 0 && (
            <div className="p-8 text-center">
              <MessageCircle size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 text-sm font-medium mb-1">
                {searchQuery ? 'No results found' : 'No conversations yet'}
              </p>
              <p className="text-gray-400 text-xs">
                {searchQuery ? 'Try a different search term' : 'Chat with a seller from their product page!'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Right Area ── */}
      {activeContact ? (
        <div className="flex-1 flex flex-col bg-white min-w-0">
          {/* Chat Header */}
          <div className="h-[68px] px-5 border-b border-gray-200 flex items-center justify-between shrink-0 bg-white">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-[#2C3E2E] md:hidden"
              >
                <ArrowLeft size={18} />
              </button>
              <Avatar className="w-9 h-9 border border-gray-200">
                <AvatarImage src={activeContact.avatar} alt={activeContact.name} className="object-cover" />
                <AvatarFallback className="bg-[#4A7C59] text-white text-xs font-bold">
                  {getInitials(activeContact.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-[#2C3E2E] font-bold text-[14px]">{activeContact.name}</h3>
                <p className={`text-xs font-medium flex items-center gap-1 ${activeContact.online ? 'text-green-600' : 'text-gray-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full inline-block ${activeContact.online ? 'bg-green-500' : 'bg-gray-300'}`} />
                  {activeContact.online ? 'Online' : 'Offline'}
                  {isMuted && <span className="ml-2 text-[11px] text-gray-400">Muted</span>}
                </p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors" aria-label="More options">
                  <MoreVertical size={18} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-48">
                <DropdownMenuCheckboxItem
                  checked={isMuted}
                  onCheckedChange={() => localActiveId && toggleMute(localActiveId)}
                >
                  <BellOff size={15} />
                  Mute chat
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator className="mx-2 my-1 bg-black/5" />
                <DropdownMenuItem
                  inset
                  variant="destructive"
                  onSelect={() => setIsDeleteOpen(true)}
                >
                  <Trash2 size={15} />
                  Delete chat
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 bg-[#F8FAF8] flex flex-col gap-3">
            {currentMessages.length === 0 && !loading ? (
              <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm border border-gray-100">
                  <MessageCircle size={24} className="text-[#4A7C59] opacity-40" />
                </div>
                <p className="text-[#2C3E2E] font-semibold mb-1">Start the conversation</p>
                <p className="text-gray-400 text-sm">Say hello to {activeContact.name}!</p>
              </div>
            ) : (
              currentMessages.map((msg) => {
                const isMe = msg.sender === 'me';
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                    {!isMe && (
                      <Avatar className="w-7 h-7 border border-gray-200 shrink-0">
                        <AvatarImage src={activeContact.avatar} className="object-cover" />
                        <AvatarFallback className="bg-[#4A7C59] text-white text-[9px]">
                          {getInitials(activeContact.name)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div className={`max-w-[65%] rounded-2xl px-4 py-2.5 ${
                      isMe
                        ? `bg-[#4A7C59] text-white rounded-tr-sm shadow-md shadow-[#4A7C59]/10 ${msg.isPending ? 'opacity-70' : ''}`
                        : 'bg-white border border-gray-200 text-[#2C3E2E] rounded-tl-sm shadow-sm'
                    }`}>
                      <p className="text-[14px] leading-relaxed break-words">{msg.text}</p>
                      <div className={`flex items-center justify-end gap-1 mt-0.5 ${isMe ? 'text-white/60' : 'text-gray-400'}`}>
                        <span className="text-[10px]">{msg.time}</span>
                        {isMe && (
                          msg.isPending
                            ? <span className="text-[9px]">Sending...</span>
                            : <CheckCheck size={11} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-gray-200 shrink-0">
            <form onSubmit={handleSend} className="flex items-end gap-2">
              <div className="flex-1 bg-[#F9FAFB] border border-gray-200 rounded-2xl
                              overflow-hidden focus-within:border-[#4A7C59] focus-within:ring-1
                              focus-within:ring-[#4A7C59]/20 transition-all">
                <textarea
                  ref={inputRef}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="w-full max-h-[120px] min-h-[44px] bg-transparent border-none px-4 py-3
                             outline-none resize-none text-[14px] text-[#2C3E2E] placeholder-gray-400"
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                />
                <div className="flex items-center px-3 pb-2">
                  <button type="button" className="p-1.5 text-gray-400 hover:text-[#4A7C59] rounded-full transition-colors ml-auto">
                    <Smile size={18} />
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="w-11 h-11 bg-[#4A7C59] text-white rounded-full flex items-center justify-center
                           hover:bg-[#3D6B4A] disabled:opacity-40 disabled:cursor-not-allowed
                           active:scale-95 transition-all shrink-0 shadow-md shadow-[#4A7C59]/20"
                aria-label="Send"
              >
                <Send size={17} className="ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAF8]">
          <div className="w-20 h-20 bg-gradient-to-br from-[#E8F4E8] to-[#D4E8D4] rounded-full
                          flex items-center justify-center mb-5 shadow-inner">
            <MessageCircle size={32} className="text-[#4A7C59]" />
          </div>
          <h3 className="text-[#2C3E2E] text-lg font-bold mb-1">Your Messages</h3>
          <p className="text-gray-400 text-sm text-center max-w-[200px]">
            Select a conversation to start chatting with a seller
          </p>
        </div>
      )}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Continue to delete?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
