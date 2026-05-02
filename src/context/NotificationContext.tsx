import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../utils/supabase';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  handleNotificationClick: (notif: AppNotification) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { userId, userType } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    if (!userId) {
      setNotifications([]);
      return;
    }
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
      
    if (!error && data) {
      setNotifications(data as AppNotification[]);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    if (!userId) return;

    const channel = supabase.channel('realtime_notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          const newNotif = payload.new as AppNotification;
          setNotifications(prev => [newNotif, ...prev]);
          
          toast.custom((t) => (
            <div className="bg-white p-4 rounded-xl shadow-lg border-2 border-[#4A7C59] flex flex-col gap-2 cursor-pointer hover:bg-[#F0F7F0] transition-colors w-[300px]"
                 onClick={() => {
                   toast.dismiss(t);
                   handleNotificationClick(newNotif);
                 }}>
              <h4 className="text-[#2C3E2E] font-bold text-sm">{newNotif.title}</h4>
              <p className="text-[#6B7C6E] text-xs">{newNotif.message}</p>
            </div>
          ), { duration: 5000 });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        () => fetchNotifications()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const handleNotificationClick = (notif: AppNotification) => {
    markAsRead(notif.id);
    if (notif.type === 'NEW_ORDER' || notif.type === 'ORDER_UPDATE') {
       if (userType === 'buyer') {
         navigate(`/orders?orderId=${notif.reference_id}`);
       } else {
         navigate(`/seller/transactions?orderId=${notif.reference_id}`);
       }
    } else if (notif.type === 'LOW_STOCK') {
       if (userType === 'seller') {
         navigate(`/seller/products`);
       }
    }
  };
  
  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  };

  const markAllAsRead = async () => {
    if (!userId) return;
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount: notifications.filter(n => !n.is_read).length,
      markAsRead,
      markAllAsRead,
      handleNotificationClick
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
