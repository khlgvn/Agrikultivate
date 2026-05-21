import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../utils/supabase';

export type UserType = 'buyer' | 'seller' | 'admin' | 'guest';

interface AuthContextType {
  userId: string | null;
  userType: UserType;
  isAuthenticated: boolean;
  userEmail: string;
  buyerProfilePicture: string | undefined;
  buyerFullName: string;
  buyerFirstName: string;
  login: (type: 'buyer' | 'seller' | 'admin', email: string) => void;
  logout: () => void;
  browseAsGuest: () => void;
  setBuyerProfilePicture: (picture: string | undefined) => void;
  setBuyerFullName: (name: string) => void;
  isLoading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [userType, setUserType] = useState<UserType>('guest');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [buyerProfilePicture, setBuyerProfilePicture] = useState<string | undefined>();
  const [buyerFullName, setBuyerFullName] = useState<string>('buyer');
  const [buyerFirstName, setBuyerFirstName] = useState<string>('buyer');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setIsAuthenticated(true);
        setUserId(session.user.id);
        setUserEmail(session.user.email || '');
        setUserType(session.user.user_metadata?.role?.toLowerCase() || 'buyer');
        setBuyerFullName(session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'buyer');
        setBuyerFirstName(session.user.user_metadata?.first_name || session.user.email?.split('@')[0] || 'buyer');
      } else {
        setIsAuthenticated(false);
        setUserId(null);
        setUserType('guest');
      }
      setIsLoading(false);
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setIsAuthenticated(true);
        setUserId(session.user.id);
        setUserEmail(session.user.email || '');
        setUserType(session.user.user_metadata?.role?.toLowerCase() || 'buyer');
        setBuyerFullName(session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'buyer');
        setBuyerFirstName(session.user.user_metadata?.first_name || session.user.email?.split('@')[0] || 'buyer');
      } else {
        setIsAuthenticated(false);
        setUserId(null);
        setUserEmail('');
        setUserType('guest');
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = (type: 'buyer' | 'seller' | 'admin', email: string) => {
    setUserType(type);
    setIsAuthenticated(true);
    setUserEmail(email);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUserType('guest');
    setIsAuthenticated(false);
    setUserId(null);
    setUserEmail('');
  };

  const browseAsGuest = () => {
    setUserType('guest');
    setIsAuthenticated(false);
    setUserId(null);
  };

  return (
    <AuthContext.Provider
      value={{
        userId,
        userType,
        isAuthenticated,
        userEmail,
        buyerProfilePicture,
        buyerFullName,
        buyerFirstName,
        login,
        logout,
        browseAsGuest,
        setBuyerProfilePicture,
        setBuyerFullName,
        isLoading,
        isAdmin: userType === 'admin'
      }}
    >
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

