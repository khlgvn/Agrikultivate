import { useState, useRef, useEffect, useCallback } from 'react';
import {
  MessageCircle, X, Minimize2, Send, Smile, ArrowLeft,
  Loader2, Maximize2, CheckCheck
} from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { useChatState } from '../context/ChatContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function ChatOverlay() {
  const {
    isOverlayOpen,
    activeContactId,
    activeProductContext,
    contacts,
    messages,
    loading,
    sendMessage,
    markRead,
    toggleOverlay,
    openChat,
    closeOverlay,
    clearActiveContact,
  } = useChatState();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [messageInput, setMessageInput] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    if (isOverlayOpen && !isMinimized && activeContactId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeContactId, isOverlayOpen, isMinimized]);

  // Focus input when opening a chat
  useEffect(() => {
    if (activeContactId && isOverlayOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [activeContactId, isOverlayOpen, isMinimized]);

  const handleSend = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const text = messageInput.trim();
      if (!text || !activeContactId) return;
      sendMessage(activeContactId, text);
      setMessageInput('');
      inputRef.current?.focus();
    },
    [messageInput, activeContactId, sendMessage]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleOpenContact = (contactId: string) => {
    openChat(contactId);
    markRead(contactId);
    setMessageInput('');
  };

  // ─── Not authenticated — nothing to render ──────────────────────────────────
  if (!isAuthenticated) return null;

  const totalUnread = contacts.reduce((sum, c) => sum + c.unread, 0);
  const activeContact = activeContactId ? contacts.find((c) => c.id === activeContactId) : null;
  const currentMessages = activeContactId ? (messages[activeContactId] || []) : [];

  // ─── Floating Button (closed state) ────────────────────────────────────────
  if (!isOverlayOpen) {
    return (
      <button
        onClick={() => { toggleOverlay(); setIsMinimized(false); }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#4A7C59] text-white rounded-full
                   shadow-lg shadow-[#4A7C59]/40 flex items-center justify-center
                   hover:bg-[#3D6B4A] hover:-translate-y-1 active:scale-95
                   transition-all duration-200 z-50"
        aria-label="Open messages"
      >
        <MessageCircle size={24} />
        {totalUnread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold
                           w-5 h-5 rounded-full flex items-center justify-center
                           border-2 border-white shadow-sm animate-pulse">
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}
      </button>
    );
  }

  // ─── Minimized Tab ──────────────────────────────────────────────────────────
  if (isMinimized) {
    return (
      <div
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-0 right-6 bg-white border border-[#D4E8D4] border-b-0
                   rounded-t-xl shadow-xl flex items-center gap-3 px-4 py-2.5
                   cursor-pointer hover:bg-[#F8FAF8] transition-colors z-50 w-64 group"
      >
        <div className="relative">
          <Avatar className="w-8 h-8 border border-[#D4E8D4]">
            {activeContact ? (
              <>
                <AvatarImage src={activeContact.avatar} alt={activeContact.name} className="object-cover" />
                <AvatarFallback className="bg-[#4A7C59] text-white text-xs">
                  {getInitials(activeContact.name)}
                </AvatarFallback>
              </>
            ) : (
              <AvatarFallback className="bg-[#4A7C59] text-white">
                <MessageCircle size={14} />
              </AvatarFallback>
            )}
          </Avatar>
          {activeContact?.online && (
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[#2C3E2E] text-sm font-bold truncate">
            {activeContact ? activeContact.name : 'Messages'}
          </p>
          <p className="text-[#6B7C6E] text-xs truncate">
            {activeContact
              ? activeContact.lastMessage || 'Click to open...'
              : totalUnread > 0
              ? `${totalUnread} unread message${totalUnread !== 1 ? 's' : ''}`
              : 'Click to open...'}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {totalUnread > 0 && (
            <span className="bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {totalUnread > 9 ? '9+' : totalUnread}
            </span>
          )}
          <button
            className="text-[#9BAD9B] hover:text-red-500 p-1 rounded transition-colors"
            onClick={(e) => { e.stopPropagation(); closeOverlay(); }}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ─── Full Overlay ───────────────────────────────────────────────────────────
  return (
    <div
      className="fixed bottom-6 right-6 w-[360px] h-[540px] bg-white rounded-2xl shadow-2xl
                 flex flex-col overflow-hidden z-50 border border-[#E8EDE8]
                 animate-in slide-in-from-bottom-4 fade-in duration-200"
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#2C3E2E] to-[#4A7C59] px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          {activeContactId ? (
            <>
              <button
                onClick={() => clearActiveContact()}
                className="text-white/70 hover:text-white transition-colors p-0.5"
                aria-label="Back to conversations"
              >
                <ArrowLeft size={18} />
              </button>
              <Avatar className="w-8 h-8 border-2 border-white/20">
                <AvatarImage src={activeContact?.avatar} alt={activeContact?.name} className="object-cover" />
                <AvatarFallback className="bg-white/20 text-white text-xs">
                  {getInitials(activeContact?.name || '')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-white text-[13px] font-bold leading-tight">{activeContact?.name || 'Contact'}</p>
                <p className="text-white/60 text-[10px] flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full inline-block ${activeContact?.online ? 'bg-green-400' : 'bg-white/30'}`} />
                  {activeContact?.online ? 'Online' : 'Offline'}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 text-white">
              <MessageCircle size={16} />
              <span className="font-bold text-[13px]">Messages</span>
              {totalUnread > 0 && (
                <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {totalUnread}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => { closeOverlay(); navigate('/messages'); }}
            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            title="Open full view"
            aria-label="Open full messages view"
          >
            <Maximize2 size={14} />
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Minimize"
          >
            <Minimize2 size={14} />
          </button>
          <button
            onClick={closeOverlay}
            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      {!activeContactId ? (
        /* ── Conversations List ─────────────────────────────────────────── */
        <div className="flex-1 overflow-y-auto bg-white flex flex-col overscroll-contain">
          {loading && contacts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="animate-spin text-[#4A7C59]" size={24} />
            </div>
          ) : contacts.length > 0 ? (
            <div className="divide-y divide-[#E8EDE8]">
              {contacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => handleOpenContact(contact.id)}
                  className="flex items-center gap-3 p-3.5 hover:bg-[#F8FAF8] cursor-pointer
                             border-b border-[#E8EDE8] transition-all text-left w-full group"
                >
                  <div className="relative shrink-0">
                    <Avatar className="w-10 h-10 border border-[#D4E8D4] group-hover:border-[#4A7C59] transition-colors">
                      <AvatarImage src={contact.avatar} alt={contact.name} className="object-cover" />
                      <AvatarFallback className="bg-[#4A7C59] text-white text-xs font-bold">
                        {getInitials(contact.name)}
                      </AvatarFallback>
                    </Avatar>
                    {contact.online && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className={`text-[13px] truncate font-bold transition-colors ${contact.unread > 0 ? 'text-[#2C3E2E]' : 'text-[#6B7C6E] group-hover:text-[#2C3E2E]'}`}>
                        {contact.name}
                      </span>
                      <span className="text-[#9BAD9B] text-[10px] whitespace-nowrap ml-2 font-medium">
                        {contact.timeFormatted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`text-[12px] truncate leading-snug font-medium ${contact.unread > 0 ? 'text-[#2C3E2E]' : 'text-[#9BAD9B]'}`}>
                        {contact.lastMessage}
                      </span>
                      {contact.unread > 0 && (
                        <span className="bg-[#4A7C59] text-white text-[9px] font-black
                                       min-w-[16px] h-5 px-1.5 rounded-full flex items-center
                                       justify-center ml-2 shrink-0 shadow-sm">
                          {contact.unread > 9 ? '9+' : contact.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 bg-[#F0F7F0] rounded-full flex items-center justify-center mb-4 border-2 border-[#D4E8D4]">
                <MessageCircle size={32} className="text-[#4A7C59] opacity-40" />
              </div>
              <p className="text-[#2C3E2E] text-sm font-black mb-2">No messages yet</p>
              <p className="text-[#9BAD9B] text-xs leading-relaxed max-w-[200px]">
                Start a conversation by inquiring about a product or chatting with a seller.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* ── Chat Room ──────────────────────────────────────────────────── */
        <div className="flex-1 flex flex-col bg-[#F8FAF8] overflow-hidden">
          {/* Product Context Card */}
          {activeProductContext && (
            <div className="bg-gradient-to-r from-[#2C3E2E]/5 to-[#4A7C59]/5 border-b-2 border-[#D4E8D4] p-4 flex items-center gap-4 shrink-0 backdrop-blur-sm">
              {activeProductContext.productImage && (
                <div className="w-16 h-16 bg-white rounded-xl overflow-hidden border-2 border-[#E8EDE8] shadow-md shrink-0">
                  <ImageWithFallback
                    src={activeProductContext.productImage}
                    alt={activeProductContext.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-[#2C3E2E] font-black text-[13px] line-clamp-2">{activeProductContext.productName}</h4>
                </div>
                {activeProductContext.productPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-[#4A7C59] font-black text-sm">₱{activeProductContext.productPrice.toLocaleString()}</span>
                    <span className="text-[#9BAD9B] text-[10px] font-bold">/unit</span>
                  </div>
                )}
                <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-wide mt-1">Discussing quantity</p>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5 overscroll-contain">
            {currentMessages.length === 0 && !loading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <div className="w-14 h-14 bg-gradient-to-br from-[#4A7C59]/10 to-[#4A7C59]/5 rounded-full flex items-center justify-center mb-3 border border-[#D4E8D4]">
                  <MessageCircle size={24} className="text-[#4A7C59] opacity-60" />
                </div>
                <p className="text-[#2C3E2E] font-black text-sm mb-1">Ready to chat!</p>
                <p className="text-[#9BAD9B] text-xs leading-relaxed">
                  Start the conversation with {activeContact?.name || 'this seller'} about the product.
                </p>
              </div>
            ) : (
              currentMessages.map((msg, idx) => {
                const isMe = msg.sender === 'me';
                const isInquiry = msg.text.toLowerCase().includes('inquiry:');
                const nextMsg = currentMessages[idx + 1];
                const nextIsInquiry = nextMsg?.text.toLowerCase().includes('inquiry:');
                const showProductCard = isInquiry && isMe && !nextIsInquiry && activeProductContext;
                
                return (
                  <div key={msg.id} className="flex flex-col gap-2">
                    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      {!isMe && (
                        <Avatar className="w-6 h-6 border border-[#D4E8D4] mr-1.5 mt-1 shrink-0 self-end">
                          <AvatarImage src={activeContact?.avatar} className="object-cover" />
                          <AvatarFallback className="bg-[#4A7C59] text-white text-[8px]">
                            {getInitials(activeContact?.name || '')}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-sm transition-all ${
                          isInquiry && isMe
                            ? `bg-gradient-to-br from-[#4A7C59] to-[#3D6B4A] text-white rounded-tr-sm border-l-4 border-[#86bc42] ${msg.isPending ? 'opacity-70' : ''}`
                            : isMe
                            ? `bg-[#4A7C59] text-white rounded-tr-sm ${msg.isPending ? 'opacity-70' : ''}`
                            : 'bg-white border border-[#E8EDE8] text-[#2C3E2E] rounded-tl-sm'
                        }`}
                      >
                        <p className="text-[13px] leading-relaxed break-words whitespace-pre-wrap">{msg.text}</p>
                        <div className={`flex items-center justify-end gap-1 mt-1.5 ${isMe ? 'text-white/60' : 'text-[#9BAD9B]'}`}>
                          <span className="text-[9px]">{msg.time}</span>
                          {isMe && (
                            msg.isPending
                              ? <span className="text-[9px] opacity-60">•</span>
                              : <CheckCheck size={10} className={isMe ? 'text-white/60' : 'text-[#9BAD9B]'} />
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Product Context Card Below Inquiry */}
                    {showProductCard && activeProductContext && (
                      <div className="flex justify-end">
                        <div className="max-w-[75%] bg-white border-2 border-[#D4E8D4] rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all">
                          {activeProductContext.productImage && (
                            <div className="w-full h-32 bg-[#F8FAF8] overflow-hidden border-b border-[#E8EDE8]">
                              <ImageWithFallback
                                src={activeProductContext.productImage}
                                alt={activeProductContext.productName}
                                className="w-full h-full object-cover hover:scale-105 transition-transform"
                              />
                            </div>
                          )}
                          <div className="p-4 space-y-2">
                            <div>
                              <p className="text-[#2C3E2E] font-black text-sm line-clamp-2">{activeProductContext.productName}</p>
                              {activeProductContext.productPrice && (
                                <p className="text-[#4A7C59] font-black text-lg mt-1">₱{activeProductContext.productPrice.toLocaleString()}<span className="text-[#9BAD9B] text-xs font-bold">/unit</span></p>
                              )}
                            </div>
                            <div className="pt-2 border-t border-[#E8EDE8]">
                              <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-wide">Product being discussed</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t-2 border-[#E8EDE8] shrink-0">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <div className="flex-1 bg-[#F8FAF8] border-2 border-[#E8EDE8] rounded-full
                              px-4 py-2.5 flex items-center gap-2
                              focus-within:border-[#4A7C59] focus-within:ring-2 focus-within:ring-[#4A7C59]/30
                              transition-all hover:border-[#D4E8D4]">
                <input
                  ref={inputRef}
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Say something..."
                  className="flex-1 bg-transparent border-none outline-none text-[13px] text-[#2C3E2E] placeholder-[#9BAD9B] font-medium"
                />
                <button
                  type="button"
                  className="text-[#9BAD9B] hover:text-[#4A7C59] transition-colors shrink-0"
                  aria-label="Emoji"
                >
                  <Smile size={16} />
                </button>
              </div>
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="w-9 h-9 bg-[#4A7C59] text-white rounded-full flex items-center justify-center
                           disabled:opacity-40 disabled:cursor-not-allowed
                           hover:bg-[#3D6B4A] active:scale-95
                           transition-all duration-150 shrink-0 shadow-lg shadow-[#4A7C59]/20 font-bold"
                aria-label="Send message"
              >
                <Send size={14} className="ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
