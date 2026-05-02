import { useState, useRef, useEffect } from 'react';
import { Bell, Check } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { formatDistanceToNow } from 'date-fns';

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount, markAllAsRead, handleNotificationClick } = useNotifications();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 bg-white border border-[#E8EDE8] rounded-xl flex items-center justify-center relative cursor-pointer hover:bg-[#F0F7F0] transition-colors"
      >
        <Bell size={20} className="text-[#4A7C59]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E8EDE8] rounded-2xl shadow-xl z-50 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#E8EDE8] flex items-center justify-between bg-[#F8FAF8]">
            <h3 className="text-[#2C3E2E] font-bold text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-[#4A7C59] text-xs font-semibold hover:underline flex items-center gap-1"
              >
                <Check size={12} /> Mark all read
              </button>
            )}
          </div>
          
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell size={32} className="text-[#9BAD9B] mx-auto mb-3 opacity-50" />
                <p className="text-[#6B7C6E] text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E8EDE8]">
                {notifications.map(notif => (
                  <div 
                    key={notif.id}
                    onClick={() => {
                      handleNotificationClick(notif);
                      setIsOpen(false);
                    }}
                    className={`p-4 cursor-pointer hover:bg-[#F0F7F0] transition-colors ${!notif.is_read ? 'bg-[#FAFFFE]' : 'bg-white'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={`text-sm ${!notif.is_read ? 'font-bold text-[#2C3E2E]' : 'font-medium text-[#4A6250]'}`}>
                        {notif.title}
                      </h4>
                      {!notif.is_read && <span className="w-2 h-2 bg-[#4A7C59] rounded-full mt-1.5 shrink-0" />}
                    </div>
                    <p className={`text-xs mb-2 line-clamp-2 ${!notif.is_read ? 'text-[#4A6250]' : 'text-[#6B7C6E]'}`}>
                      {notif.message}
                    </p>
                    <p className="text-[10px] text-[#9BAD9B] font-medium">
                      {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
