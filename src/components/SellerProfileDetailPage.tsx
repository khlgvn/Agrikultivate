import { useEffect, useState } from 'react';
import { ArrowLeft, Camera, Package, CreditCard, MapPin, Bell, HelpCircle, User, ChevronRight, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { AddressManager } from './AddressManager';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';

interface SellerProfileDetailPageProps {
  userEmail: string;
  onClose: () => void;
  onOpenListings?: () => void;
  onOpenPurchases?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToMarketplace?: () => void;
  onNavigateToEvents?: () => void;
  onLogout?: () => void;
  onOpenProModal?: () => void;
}

export function SellerProfileDetailPage({ 
  userEmail, 
  onClose, 
  onOpenPurchases, 
  onLogout
}: SellerProfileDetailPageProps) {
  const { userId } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | undefined>();
  const [formErrors, setFormErrors] = useState<{ firstName?: string; lastName?: string; username?: string; email?: string; phoneNumber?: string }>({});
  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from('users')
        .select('first_name, middle_name, last_name, username, email, phone_number')
        .eq('id', userId)
        .single();

      if (error || !data) return;
      setFirstName(data.first_name || '');
      setMiddleName(data.middle_name || '');
      setLastName(data.last_name || '');
      setUsername(data.username || '');
      setEmail(data.email || userEmail);
      setPhoneNumber(data.phone_number || '');
    };

    loadProfile();
  }, [userId, userEmail]);

  useEffect(() => {
    const nextErrors: typeof formErrors = {};
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedUser = username.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phoneNumber.trim();

    if (!trimmedFirst) nextErrors.firstName = 'First name is required.';
    if (!trimmedLast) nextErrors.lastName = 'Last name is required.';
    if (!trimmedUser) nextErrors.username = 'Username is required.';
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!trimmedPhone || !/^\+?[0-9\-\s]{7,}$/.test(trimmedPhone)) {
      nextErrors.phoneNumber = 'Enter a valid phone number.';
    }

    setFormErrors(nextErrors);
    setIsFormValid(Object.keys(nextErrors).length === 0);
  }, [firstName, lastName, username, email, phoneNumber]);

  const handleSaveChanges = async () => {
    if (!userId) return;
    if (!isFormValid) {
      alert('Please fix the highlighted fields before saving.');
      return;
    }

    const full_name = [firstName, middleName, lastName].filter(Boolean).join(' ');

    const { error } = await supabase
      .from('users')
      .update({
        name: full_name,
        first_name: firstName,
        middle_name: middleName,
        last_name: lastName,
        username,
        email,
        phone_number: phoneNumber
      })
      .eq('id', userId);

    if (!error) {
      await supabase.auth.updateUser({
        email,
        data: {
          full_name,
          first_name: firstName,
          middle_name: middleName,
          last_name: lastName,
          username,
          phone_number: phoneNumber
        }
      });
    }

    alert(error ? 'Failed to update profile.' : 'Profile changes saved successfully!');
  };

  return (
    <div className="min-h-screen bg-[#F5F1E8]">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => {
            setShowLogoutConfirm(false);
            onLogout && onLogout();
          }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      <div className="bg-[#4A7C59] px-8 py-6">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <h1 className="text-white text-2xl font-bold">My Profile</h1>
          <button 
            onClick={onClose}
            className="flex items-center gap-2 bg-white text-[#2C3E2E] px-6 py-2.5 rounded-xl hover:bg-[#F5F1E8] transition-colors font-bold shadow-md"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          <aside className="col-span-3">
            <div className="bg-white rounded-2xl p-6 mb-6 text-center border-2 border-[#D4E8D4] shadow-sm">
              <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-[#D4E8D4]">
                <AvatarFallback className="bg-[#4A7C59] text-white text-2xl font-bold">
                  {getInitials([firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0])}
                </AvatarFallback>
              </Avatar>
              <p className="text-[#2C3E2E] font-bold mb-1">{[firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0]}</p>
              <p className="text-[#6B7C6E] text-xs font-semibold uppercase tracking-wider">Seller Account</p>
            </div>

            <nav className="bg-white rounded-2xl p-4 border-2 border-[#D4E8D4] shadow-sm space-y-2">
              <button 
                onClick={() => setActiveSection('account')}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all ${activeSection === 'account' ? 'bg-[#4A7C59] text-white shadow-md' : 'text-[#2C3E2E] hover:bg-[#F0F7F0]'}`}
              >
                <div className="flex items-center gap-3">
                  <User size={18} />
                  <span className="text-sm font-bold">Account Settings</span>
                </div>
                <ChevronRight size={18} className={activeSection === 'account' ? 'opacity-100' : 'opacity-0'} />
              </button>

              <button 
                onClick={onOpenPurchases}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-[#2C3E2E] hover:bg-[#F0F7F0] rounded-xl transition-all"
              >
                <div className="flex items-center gap-3">
                  <Package size={18} />
                  <span className="text-sm font-bold">Sales History</span>
                </div>
              </button>

              <button 
                onClick={() => setActiveSection('addresses')}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all ${activeSection === 'addresses' ? 'bg-[#4A7C59] text-white shadow-md' : 'text-[#2C3E2E] hover:bg-[#F0F7F0]'}`}
              >
                <div className="flex items-center gap-3">
                  <MapPin size={18} />
                  <span className="text-sm font-bold">Pickup Addresses</span>
                </div>
                <ChevronRight size={18} className={activeSection === 'addresses' ? 'opacity-100' : 'opacity-0'} />
              </button>
            </nav>
          </aside>

          <main className="col-span-9 space-y-6">
            {activeSection === 'account' && (
              <div className="bg-white rounded-2xl p-8 border-2 border-[#D4E8D4] shadow-sm">
                <h3 className="text-[#2C3E2E] text-xl font-bold mb-8">Personal Information</h3>
                
                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">First Name</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all ${
                        formErrors.firstName ? 'border-red-300 focus:border-red-500' : 'border-[#E8EDE8] focus:border-[#4A7C59]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Last Name</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all ${
                        formErrors.lastName ? 'border-red-300 focus:border-red-500' : 'border-[#E8EDE8] focus:border-[#4A7C59]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Middle Name</label>
                    <input
                      type="text"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button 
                    onClick={handleSaveChanges}
                    disabled={!isFormValid}
                    className="px-8 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-all font-bold shadow-md disabled:opacity-50"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'addresses' && (
              <div className="bg-white rounded-2xl p-8 border-2 border-[#D4E8D4] shadow-sm">
                <AddressManager />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
