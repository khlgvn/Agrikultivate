import { useEffect, useState } from 'react';
import { ArrowLeft, Camera, Package, CreditCard, MapPin, Bell, HelpCircle, User, ChevronRight, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
// import defaultAvatar from 'figma:asset/57d22bae65f00843a07dd49ecc9666ad3683ad27.png';

import { LogoutConfirmModal } from './LogoutConfirmModal';
import { AddressManager, Address } from './AddressManager';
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
  onOpenListings, 
  onOpenPurchases, 
  onNavigateToDashboard, 
  onNavigateToMarketplace, 
  onNavigateToEvents, 
  onLogout, 
  onOpenProModal 
}: SellerProfileDetailPageProps) {
  const { userId } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('09XX-XXX-XXXX');
  const [homeAddress, setHomeAddress] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | undefined>();
  const [formErrors, setFormErrors] = useState<{ firstName?: string; lastName?: string; username?: string; email?: string; phoneNumber?: string; homeAddress?: string }>({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([
    { id: '1', label: 'Farm', fullAddress: 'Green Valley Farm, Highland Area', isDefault: true }
  ]);

  const handleAddAddress = (newAddr: Omit<Address, 'id'>) => {
    const newId = Date.now().toString();
    if (newAddr.isDefault) {
      setSavedAddresses(savedAddresses.map(a => ({ ...a, isDefault: false })).concat({ ...newAddr, id: newId }));
    } else {
      setSavedAddresses([...savedAddresses, { ...newAddr, id: newId }]);
    }
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(savedAddresses.filter(a => a.id !== id));
  };

  const handleSetDefaultAddress = (id: string) => {
    setSavedAddresses(savedAddresses.map(a => ({ ...a, isDefault: a.id === id })));
  };

  useEffect(() => {
    if (!userId) return;

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from('users')
        .select('first_name, middle_name, last_name, username, email, phone_number, home_address')
        .eq('id', userId)
        .single();

      if (error || !data) return;
      setFirstName(data.first_name || '');
      setMiddleName(data.middle_name || '');
      setLastName(data.last_name || '');
      setUsername(data.username || '');
      setEmail(data.email || userEmail);
      setPhoneNumber(data.phone_number || '');
      setHomeAddress(data.home_address || '');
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
    const trimmedAddress = homeAddress.trim();

    if (!trimmedFirst) nextErrors.firstName = 'First name is required.';
    if (!trimmedLast) nextErrors.lastName = 'Last name is required.';
    if (!trimmedUser) nextErrors.username = 'Username is required.';
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!trimmedPhone || !/^\+?[0-9\-\s]{7,}$/.test(trimmedPhone)) {
      nextErrors.phoneNumber = 'Enter a valid phone number.';
    }
    if (!trimmedAddress) nextErrors.homeAddress = 'Home address is required.';

    setFormErrors(nextErrors);
    setIsFormValid(Object.keys(nextErrors).length === 0);
  }, [firstName, lastName, username, email, phoneNumber, homeAddress]);

  const handlePhotoUpload = () => {
    alert('Photo upload functionality - integrate with file picker');
  };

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
        phone_number: phoneNumber,
        home_address: homeAddress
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
          phone_number: phoneNumber,
          home_address: homeAddress
        }
      });
    }

    alert(error ? 'Failed to update profile.' : 'Profile changes saved successfully!');
  };

  return (
    <div className="min-h-screen bg-[#F5F1E8]">
      {/* Logout Confirm Modal */}
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => {
            setShowLogoutConfirm(false);
            onLogout && onLogout();
          }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* Top Header Bar */}
      <div className="bg-[#4A7C59] px-8 py-6">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <h1 className="text-white text-2xl">My Profile</h1>
          <button 
            onClick={onClose}
            className="flex items-center gap-2 bg-white text-[#2C3E2E] px-6 py-2.5 rounded-lg hover:bg-[#F5F1E8] transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Navigation Menu */}
          <aside className="col-span-3">
            {/* Profile Summary Card */}
            <div className="bg-white rounded-2xl p-6 mb-6 text-center border border-[#E5E7EB]">
              <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-[#D4E8D4]">
                <AvatarImage src={profilePicture} alt={firstName} className="object-cover" />
                <AvatarFallback className="bg-[#4A7C59] text-white text-2xl font-bold">
                  {getInitials([firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0])}
                </AvatarFallback>
              </Avatar>
              <p className="text-[#2C3E2E] font-medium mb-1">{[firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0]}</p>
              <p className="text-[#6B7C6E] text-sm">Seller Account</p>
            </div>

            {/* Navigation Menu */}
            <nav className="bg-white rounded-2xl p-4 border border-[#E5E7EB] space-y-2">
              <button 
                onClick={() => setActiveSection('account')}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all ${activeSection === 'account' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'}`}
              >
                <div className="flex items-center gap-3">
                  <User size={18} />
                  <span className="text-sm">Account Settings</span>
                </div>
                <ChevronRight size={18} className={activeSection === 'account' ? 'opacity-100' : 'opacity-0'} />
              </button>

              <button 
                onClick={onOpenPurchases}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-[#2C3E2E] hover:bg-[#F5F1E8] rounded-xl transition-all"
              >
                <div className="flex items-center gap-3">
                  <Package size={18} />
                  <span className="text-sm">Order History</span>
                </div>
                <ChevronRight size={18} className="opacity-0" />
              </button>

              <button 
                onClick={() => setActiveSection('addresses')}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all ${activeSection === 'addresses' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'}`}
              >
                <div className="flex items-center gap-3">
                  <MapPin size={18} />
                  <span className="text-sm">Shipping Addresses</span>
                </div>
                <ChevronRight size={18} className={activeSection === 'addresses' ? 'opacity-100' : 'opacity-0'} />
              </button>

              <button className="w-full flex items-center justify-between gap-3 px-4 py-3 text-[#2C3E2E] hover:bg-[#F5F1E8] rounded-xl transition-all">
                <div className="flex items-center gap-3">
                  <Bell size={18} />
                  <span className="text-sm">Notifications</span>
                </div>
                <ChevronRight size={18} className="opacity-0" />
              </button>
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="col-span-9 space-y-6">
            {activeSection === 'account' && (
              <>
            {/* Profile Picture Section */}
            <div className="bg-white rounded-2xl p-8 border border-[#E5E7EB]">
              <h3 className="text-[#2C3E2E] text-lg mb-6">Profile Picture</h3>
              <div className="flex items-center gap-8">
                <div className="relative">
                  <Avatar className="w-32 h-32 border-2 border-[#D4E8D4]">
                    <AvatarImage src={profilePicture} alt={firstName} className="object-cover" />
                    <AvatarFallback className="bg-[#4A7C59] text-white text-3xl font-bold">
                      {getInitials([firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0])}
                    </AvatarFallback>
                  </Avatar>
                  <button 
                    onClick={handlePhotoUpload}
                    className="absolute bottom-0 right-0 w-10 h-10 bg-[#4A7C59] rounded-full flex items-center justify-center hover:bg-[#7FB069] transition-colors shadow-lg"
                  >
                    <Camera size={18} className="text-white" />
                  </button>
                </div>
                <div>
                  <p className="text-[#4A7C59] font-medium mb-2">Upload a new profile picture</p>
                  <p className="text-[#6B7C6E] text-sm mb-4">JPG, PNG or GIF. Max size 5MB</p>
                  <button 
                    onClick={handlePhotoUpload}
                    className="px-5 py-2 bg-[#F5F1E8] text-[#4A7C59] rounded-lg hover:bg-[#E8C547] hover:text-[#2C3E2E] transition-colors border border-[#D1D5DB]"
                  >
                    Choose File
                  </button>
                </div>
              </div>
            </div>

            {/* Personal Information Section */}
            <div className="bg-white rounded-2xl p-8 border border-[#E5E7EB]">
              <h3 className="text-[#2C3E2E] text-lg mb-6">Personal Information</h3>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                {/* First Name */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] ${
                      formErrors.firstName ? 'border-red-300 focus:ring-red-200' : 'border-[#D1D5DB] focus:ring-[#4A7C59]'
                    }`}
                    placeholder="Enter your first name"
                  />
                  {formErrors.firstName && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.firstName}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] ${
                      formErrors.lastName ? 'border-red-300 focus:ring-red-200' : 'border-[#D1D5DB] focus:ring-[#4A7C59]'
                    }`}
                    placeholder="Enter your last name"
                  />
                  {formErrors.lastName && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.lastName}</p>
                  )}
                </div>

                {/* Middle Name */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Middle Name (Optional)</label>
                  <input
                    type="text"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] border-[#D1D5DB] focus:ring-[#4A7C59]"
                    placeholder="Enter your middle name"
                  />
                </div>

                {/* Username */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] ${
                      formErrors.username ? 'border-red-300 focus:ring-red-200' : 'border-[#D1D5DB] focus:ring-[#4A7C59]'
                    }`}
                    placeholder="e.g. agri_farmer"
                  />
                  {formErrors.username && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.username}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Phone Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] ${
                      formErrors.phoneNumber ? 'border-red-300 focus:ring-red-200' : 'border-[#D1D5DB] focus:ring-[#4A7C59]'
                    }`}
                    placeholder="09XX-XXX-XXXX"
                  />
                  {formErrors.phoneNumber && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.phoneNumber}</p>
                  )}
                </div>

                {/* Email Address - Full Width */}
                <div className="col-span-2">
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] ${
                      formErrors.email ? 'border-red-300 focus:ring-red-200' : 'border-[#D1D5DB] focus:ring-[#4A7C59]'
                    }`}
                    placeholder="your.email@msuiit.edu.ph"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>
                  )}
                </div>

                <div className="col-span-2">
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Home Address</label>
                  <textarea
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    placeholder="Street, barangay, city, province"
                    rows={3}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent bg-white text-[#2C3E2E] resize-none ${
                      formErrors.homeAddress ? 'border-red-300 focus:ring-red-200' : 'border-[#D1D5DB] focus:ring-[#4A7C59]'
                    }`}
                  />
                  {formErrors.homeAddress && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.homeAddress}</p>
                  )}
                </div>
              </div>

              {/* Save Changes Button */}
              <div className="flex justify-end">
                <button 
                  onClick={handleSaveChanges}
                  disabled={!isFormValid}
                  className="px-8 py-3 bg-[#4A7C59] text-white rounded-lg hover:bg-[#7FB069] transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Save Changes
                </button>
              </div>
            </div>

            {/* Security & Account Management */}
            <div className="grid grid-cols-2 gap-6">
              {/* Security Section */}
              <div className="bg-white rounded-2xl p-8 border border-[#E5E7EB]">
                <h3 className="text-[#2C3E2E] text-lg mb-6">Security</h3>
                
                <button className="w-full flex items-center justify-between px-4 py-3 border border-[#D1D5DB] rounded-lg hover:bg-[#F5F1E8] transition-colors mb-3">
                  <span className="text-[#2C3E2E]">Change Password</span>
                  <ChevronRight size={20} className="text-[#6B7C6E]" />
                </button>

                <button className="w-full flex items-center justify-between px-4 py-3 border border-[#D1D5DB] rounded-lg hover:bg-[#F5F1E8] transition-colors">
                  <span className="text-[#2C3E2E]">Two-Factor Authentication</span>
                  <ChevronRight size={20} className="text-[#6B7C6E]" />
                </button>
              </div>

              {/* Account Management Section */}
              <div className="bg-white rounded-2xl p-8 border border-[#E5E7EB]">
                <h3 className="text-[#2C3E2E] text-lg mb-6">Account Management</h3>
                
                <button className="w-full flex items-center justify-between px-4 py-3 border border-[#D1D5DB] rounded-lg hover:bg-[#F5F1E8] transition-colors mb-3">
                  <span className="text-[#2C3E2E]">Privacy Settings</span>
                  <ChevronRight size={20} className="text-[#6B7C6E]" />
                </button>

                <button 
                  onClick={() => setShowLogoutConfirm(true)}
                  className="w-full flex items-center justify-between px-4 py-3 border border-[#DC2626] rounded-lg hover:bg-[#FEE2E2] transition-colors text-[#DC2626]"
                >
                  <span>Delete Account</span>
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
            </>
            )}

            {activeSection === 'addresses' && (
              <div className="bg-white rounded-2xl p-8 border border-[#E5E7EB]">
                <AddressManager
                  addresses={savedAddresses}
                  onAddAddress={handleAddAddress}
                  onDeleteAddress={handleDeleteAddress}
                  onSetDefault={handleSetDefaultAddress}
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
