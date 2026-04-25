import { useState } from 'react';
import { ArrowLeft, Camera, Package, CreditCard, MapPin, Bell, HelpCircle, User, ChevronRight, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
// import defaultAvatar from 'figma:asset/57d22bae65f00843a07dd49ecc9666ad3683ad27.png';

import { LogoutConfirmModal } from './LogoutConfirmModal';
import { AddressManager, Address } from './AddressManager';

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
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [fullName, setFullName] = useState(userEmail.split('@')[0]);
  const [email, setEmail] = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('09XX-XXX-XXXX');
  const [profilePicture, setProfilePicture] = useState<string | undefined>();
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

  const handlePhotoUpload = () => {
    alert('Photo upload functionality - integrate with file picker');
  };

  const handleSaveChanges = () => {
    alert('Profile changes saved successfully!');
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
                <AvatarImage src={profilePicture} alt={fullName} className="object-cover" />
                <AvatarFallback className="bg-[#4A7C59] text-white text-2xl font-bold">
                  {getInitials(fullName)}
                </AvatarFallback>
              </Avatar>
              <p className="text-[#2C3E2E] font-medium mb-1">{fullName}</p>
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
                    <AvatarImage src={profilePicture} alt={fullName} className="object-cover" />
                    <AvatarFallback className="bg-[#4A7C59] text-white text-3xl font-bold">
                      {getInitials(fullName)}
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
                {/* Full Name */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent bg-white text-[#2C3E2E]"
                    placeholder="Enter your full name"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Phone Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent bg-white text-[#2C3E2E]"
                    placeholder="09XX-XXX-XXXX"
                  />
                </div>

                {/* Email Address - Full Width */}
                <div className="col-span-2">
                  <label className="block text-[#2C3E2E] text-sm mb-2 font-medium">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent bg-white text-[#2C3E2E]"
                    placeholder="your.email@msuiit.edu.ph"
                  />
                </div>
              </div>

              {/* Save Changes Button */}
              <div className="flex justify-end">
                <button 
                  onClick={handleSaveChanges}
                  className="px-8 py-3 bg-[#4A7C59] text-white rounded-lg hover:bg-[#7FB069] transition-colors font-medium"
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
