import { useEffect, useState } from 'react';
import { User, Package, CreditCard, MapPin, Bell, HelpCircle, ChevronRight, ArrowLeft, Camera } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { AddressManager } from './AddressManager';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';

interface BuyerProfilePageProps {
  userEmail: string;
  onClose: () => void;
  profilePicture?: string;
  onProfilePictureChange?: (picture: string) => void;
  fullName?: string;
  onFullNameChange?: (name: string) => void;
  isPro?: boolean;
}

export function BuyerProfilePage({ userEmail, onClose, profilePicture, onProfilePictureChange, fullName = 'buyer', onFullNameChange, isPro = false }: BuyerProfilePageProps) {
  const { userId } = useAuth();
  const [activeSection, setActiveSection] = useState('account');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [formErrors, setFormErrors] = useState<{ firstName?: string; lastName?: string; username?: string; email?: string; phoneNumber?: string }>({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);

  useEffect(() => {
    setEmail(userEmail);
  }, [userEmail]);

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

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        onProfilePictureChange?.(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async () => {
    if (!userId) return;
    if (!isFormValid) {
      alert('Please fix the highlighted fields before saving.');
      return;
    }
    const full_name = [firstName, middleName, lastName].filter(Boolean).join(' ');
    onFullNameChange?.(full_name);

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

    alert(error ? 'Failed to update profile.' : 'Profile updated successfully!');
  };

  const recentOrders = [
    {
      id: 'ORD-2401',
      date: 'Nov 10, 2025',
      items: 3,
      total: 920,
      status: 'Delivered',
      image: 'https://images.unsplash.com/photo-1657288649124-b80bdee3c17e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwdmVnZXRhYmxlcyUyMGZyZXNofGVufDF8fHx8MTc2ODEwMzQxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const paymentMethods = [
    { id: 1, type: 'GCash', number: '0917-XXX-5432', isDefault: true }
  ];

  const menuItems = [
    { id: 'account', icon: User, label: 'Account Settings' },
    { id: 'orders', icon: Package, label: 'Order History' },
    { id: 'payment', icon: CreditCard, label: 'Payment Methods' },
    { id: 'addresses', icon: MapPin, label: 'Shipping Addresses' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'help', icon: HelpCircle, label: 'Help & Support' }
  ];

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar Navigation */}
      <aside className="w-80 bg-gradient-to-b from-[#4A7C59] to-[#7FB069] p-6 flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-white text-xl">My Profile</h2>
          <button 
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-opacity-90 rounded-lg transition-colors text-[#2C3E2E] text-sm font-medium shadow-md"
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>

        {/* Profile Summary */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          <Avatar className="w-20 h-20 mb-4 mx-auto border-4 border-[#A8D5BA]">
            <AvatarImage src={profilePicture} alt={firstName || fullName} className="object-cover" />
            <AvatarFallback className="bg-[#4A7C59] text-white text-xl font-bold">
              {getInitials([firstName, lastName].filter(Boolean).join(' ') || fullName || email.split('@')[0])}
            </AvatarFallback>
          </Avatar>
          <p className="text-center mb-1 text-[#2C3E2E] font-medium">{[firstName, lastName].filter(Boolean).join(' ') || fullName}</p>
          <p className="text-center text-xs text-[#6B7C6E]">Buyer Account</p>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeSection === item.id
                  ? 'bg-[#E8C547] text-[#2C3E2E]'
                  : 'text-white hover:bg-white hover:bg-opacity-10'
              }`}
            >
              <item.icon size={20} />
              <span className="flex-1 text-left text-sm">{item.label}</span>
              <ChevronRight size={16} className={activeSection === item.id ? 'opacity-100' : 'opacity-0'} />
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 bg-[#F9FAFB]">
        {/* Account Settings */}
        {activeSection === 'account' && (
          <div>
            <h1 className="text-[#2C3E2E] text-2xl mb-6">Account Settings</h1>
            <div className="grid gap-6">
              {/* Profile Picture Section */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-[#A8D5BA]">
                <h3 className="text-[#2C3E2E] text-lg mb-4">Profile Picture</h3>
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <Avatar className="w-32 h-32 border-4 border-[#A8D5BA]">
                      <AvatarImage src={profilePicture} alt={firstName || fullName} className="object-cover" />
                      <AvatarFallback className="bg-[#4A7C59] text-white text-3xl font-bold">
                        {getInitials([firstName, lastName].filter(Boolean).join(' ') || fullName || email.split('@')[0])}
                      </AvatarFallback>
                    </Avatar>
                    <label className="absolute bottom-0 right-0 w-10 h-10 bg-[#4A7C59] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#7FB069] transition-colors shadow-lg">
                      <Camera size={20} className="text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePictureChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <p className="text-[#2C3E2E] mb-2">Upload a new profile picture</p>
                    <p className="text-[#6B7C6E] text-sm">JPG, PNG or GIF. Max size 5MB</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-[#A8D5BA]">
                <h3 className="text-[#2C3E2E] text-lg mb-4">Personal Information</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#2C3E2E] text-sm mb-2">First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] ${
                          formErrors.firstName ? 'border-red-300 focus:ring-red-200' : 'border-[#A8D5BA] focus:ring-[#4A7C59]'
                        }`}
                      />
                      {formErrors.firstName && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.firstName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[#2C3E2E] text-sm mb-2">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] ${
                          formErrors.lastName ? 'border-red-300 focus:ring-red-200' : 'border-[#A8D5BA] focus:ring-[#4A7C59]'
                        }`}
                      />
                      {formErrors.lastName && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.lastName}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#2C3E2E] text-sm mb-2">Middle Name (Optional)</label>
                      <input
                        type="text"
                        value={middleName}
                        onChange={(e) => setMiddleName(e.target.value)}
                        className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] border-[#A8D5BA] focus:ring-[#4A7C59]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#2C3E2E] text-sm mb-2">Username</label>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] ${
                          formErrors.username ? 'border-red-300 focus:ring-red-200' : 'border-[#A8D5BA] focus:ring-[#4A7C59]'
                        }`}
                      />
                      {formErrors.username && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.username}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#2C3E2E] text-sm mb-2">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] ${
                        formErrors.email ? 'border-red-300 focus:ring-red-200' : 'border-[#A8D5BA] focus:ring-[#4A7C59]'
                      }`}
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[#2C3E2E] text-sm mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="09XX-XXX-XXXX"
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] ${
                        formErrors.phoneNumber ? 'border-red-300 focus:ring-red-200' : 'border-[#A8D5BA] focus:ring-[#4A7C59]'
                      }`}
                    />
                    {formErrors.phoneNumber && (
                      <p className="mt-1 text-xs text-red-600">{formErrors.phoneNumber}</p>
                    )}
                  </div>
                </div>
                <button 
                  onClick={handleSaveChanges}
                  disabled={!isFormValid}
                  className="mt-6 px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Save Changes
                </button>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-[#A8D5BA]">
                <h3 className="text-[#2C3E2E] text-lg mb-4">Security</h3>
                <button className="w-full flex items-center justify-between px-4 py-3 border-2 border-[#A8D5BA] rounded-xl hover:bg-[#F5F1E8] transition-colors">
                  <span className="text-[#2C3E2E]">Change Password</span>
                  <ChevronRight size={20} className="text-[#6B7C6E]" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order History */}
        {activeSection === 'orders' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-[#2C3E2E] text-2xl">Order History</h1>
            </div>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl p-6 hover:shadow-md transition-all border-2 border-[#A8D5BA]">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-[#A8D5BA] to-[#7FB069] rounded-xl overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={order.image}
                        alt={order.id}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#2C3E2E]">Order #{order.id}</h3>
                        <span className="px-3 py-1 rounded-full text-xs border-2 bg-[#7FB069] text-white border-[#7FB069]">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[#6B7C6E] text-sm mb-1">{order.date}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-gray-500 text-sm">{order.total}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shipping Addresses */}
        {activeSection === 'addresses' && (
          <AddressManager />
        )}

        {/* Notifications */}
        {activeSection === 'notifications' && (
          <div>
            <h1 className="text-[#2C3E2E] text-2xl mb-6">Notification Settings</h1>
            <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-[#A8D5BA]">
              <p className="text-[#6B7C6E]">Manage how you receive updates.</p>
            </div>
          </div>
        )}

        {/* Help & Support */}
        {activeSection === 'help' && (
          <div>
            <h1 className="text-[#2C3E2E] text-2xl mb-6">Help & Support</h1>
            <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-[#A8D5BA]">
              <p className="text-[#6B7C6E]">Need help? Contact our support team.</p>
            </div>
          </div>
        )}
      </main>

      {/* Success Notification */}
      {showSuccessNotification && (
        <div className="fixed top-8 right-8 bg-white border-2 border-[#4A7C59] rounded-xl shadow-2xl p-4 flex items-center gap-3 z-50 animate-slide-in">
          <p className="text-[#2C3E2E] font-medium">Changes Saved!</p>
        </div>
      )}
    </div>
  );
}