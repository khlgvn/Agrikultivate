import { useEffect, useState } from 'react';
import {
  ArrowLeft, User, MapPin, Package, Shield,
  ChevronRight, CheckCircle, Loader2, Camera, Save, LogOut, CreditCard, Upload, Image as ImageIcon,
  History
} from 'lucide-react';
import { TransactionsView } from './TransactionsView';
import { Avatar, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { AddressManager } from './AddressManager';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface SellerProfileDetailPageProps {
  userEmail: string;
  onClose: () => void;
  onOpenListings?: () => void;
  onOpenPurchases?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToMarketplace?: () => void;
  onLogout?: () => void;
  onOpenProModal?: () => void;
}

const SECTIONS = [
  { id: 'account',   label: 'Account Info',    icon: User,    desc: 'Name, email, phone' },
  { id: 'addresses', label: 'Pickup Addresses', icon: MapPin,  desc: 'Your seller addresses' },
  { id: 'orders',    label: 'Sales History',    icon: Package, desc: 'Past orders & purchases' },
  { id: 'payment',   label: 'Payment Methods',  icon: CreditCard, desc: 'GCash & QR settings' },
  { id: 'security',  label: 'Security',         icon: Shield,  desc: 'Password & access' },
];

export function SellerProfileDetailPage({
  userEmail,
  onClose,
  onOpenPurchases,
  onLogout,
}: SellerProfileDetailPageProps) {
  const { userId } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [isSaving, setIsSaving] = useState(false);

  const [firstName, setFirstName]   = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName]     = useState('');
  const [username, setUsername]     = useState('');
  const [email, setEmail]           = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [gcashQrUrl, setGcashQrUrl] = useState<string | null>(null);
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    supabase.from('users')
      .select('first_name, middle_name, last_name, username, email, phone_number, gcash_qr_url, profile_picture')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (!data) return;
        setFirstName(data.first_name || '');
        setMiddleName(data.middle_name || '');
        setLastName(data.last_name || '');
        setUsername(data.username || '');
        setEmail(data.email || userEmail);
        setPhoneNumber(data.phone_number || '');
        setGcashQrUrl(data.gcash_qr_url || null);
        setAvatarUrl(data.profile_picture || null);
      });
  }, [userId, userEmail]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    
    setIsUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profiles')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('users')
        .update({ profile_picture: publicUrl })
        .eq('id', userId);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      toast.success('Profile picture updated!');
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const isValid = firstName.trim() && lastName.trim() && email.trim().includes('@');

  const handleSave = async () => {
    if (!userId || !isValid) return;
    setIsSaving(true);
    const full_name = [firstName, middleName, lastName].filter(Boolean).join(' ');
    const { error } = await supabase.from('users').update({
      name: full_name, first_name: firstName, middle_name: middleName,
      last_name: lastName, username, email, phone_number: phoneNumber,
    }).eq('id', userId);

    if (!error) {
      await supabase.auth.updateUser({ email, data: { full_name, first_name: firstName } });
      toast.success('Profile updated successfully!');
    } else {
      toast.error('Failed to save. Try again.');
    }
    setIsSaving(false);
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    
    setIsUploadingQr(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('gcash-qr')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('gcash-qr').getPublicUrl(fileName);
      const url = `${data.publicUrl}?t=${Date.now()}`; // cache busting

      const { error: updateError } = await supabase.from('users').update({ gcash_qr_url: url }).eq('id', userId);
      if (updateError) throw updateError;

      setGcashQrUrl(url);
      toast.success('GCash QR Code uploaded successfully!');
    } catch (err: any) {
      toast.error('Failed to upload QR code');
      console.error(err);
    } finally {
      setIsUploadingQr(false);
    }
  };

  const displayName = [firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0];

  return (
    <div className="min-h-screen bg-[#F5F7F5] flex flex-col">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); onLogout?.(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* ── Top bar ── */}
      <div className="bg-[#2C3E2E] px-8 py-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all"
          >
            <ArrowLeft size={18} className="text-white" />
          </button>
          <div>
            <h1 className="text-white font-black text-lg">Settings</h1>
            <p className="text-white/50 text-xs font-bold uppercase tracking-widest">Account &amp; Preferences</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-sm font-black rounded-xl transition-all"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* ── Sidebar ── */}
        <aside className="w-80 shrink-0 bg-white border-r border-[#E8EDE8] flex flex-col overflow-y-auto">
          {/* Profile summary */}
          <div className="p-8 border-b border-[#F0F7F0]">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                <Avatar className="w-24 h-24 border-4 border-[#4A7C59]/20 shadow-xl">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <AvatarFallback className="bg-gradient-to-br from-[#2C3E2E] to-[#4A7C59] text-white text-3xl font-black">
                      {getInitials(displayName)}
                    </AvatarFallback>
                  )}
                </Avatar>
                <label className="absolute bottom-0 right-0 w-8 h-8 bg-[#4A7C59] rounded-full flex items-center justify-center border-2 border-white shadow-md hover:bg-[#7FB069] transition-all cursor-pointer">
                  {isUploadingAvatar ? <Loader2 size={13} className="text-white animate-spin" /> : <Camera size={13} className="text-white" />}
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploadingAvatar} />
                </label>
              </div>
              <p className="text-[#2C3E2E] font-black text-lg leading-tight">{displayName}</p>
              <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-1">Seller Account</p>
              <p className="text-[#9BAD9B] text-xs mt-1">{email}</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1">
            <p className="text-[#9BAD9B] text-[9px] font-black uppercase tracking-[0.2em] px-4 mb-3">Settings</p>
            {SECTIONS.map(({ id, label, icon: Icon, desc }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveSection(id)}
                  className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all text-left group ${
                    isActive
                      ? 'bg-[#4A7C59] shadow-md shadow-[#4A7C59]/20'
                      : 'hover:bg-[#F8FBF8]'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    isActive ? 'bg-white/20' : 'bg-[#F0F7F0] group-hover:bg-[#E8F4E8]'
                  }`}>
                    <Icon size={18} className={isActive ? 'text-white' : 'text-[#4A7C59]'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-black ${isActive ? 'text-white' : 'text-[#2C3E2E]'}`}>{label}</p>
                    <p className={`text-[10px] font-bold ${isActive ? 'text-white/60' : 'text-[#9BAD9B]'}`}>{desc}</p>
                  </div>
                  <ChevronRight size={15} className={`transition-colors ${isActive ? 'text-white/60' : 'text-[#D4E8D4] group-hover:text-[#9BAD9B]'}`} />
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── Content ── */}
        <main className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          {activeSection === 'account' && (
            <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div className="mb-8">
                <h2 className="text-[#2C3E2E] font-black text-2xl">Personal Information</h2>
                <p className="text-[#9BAD9B] text-sm font-bold mt-1">Update your profile details and contact info</p>
              </div>

              <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] p-8 shadow-sm space-y-6">
                <div className="grid grid-cols-2 gap-5">
                  <FormField
                    label="First Name"
                    value={firstName}
                    onChange={setFirstName}
                    required
                    error={!firstName.trim() ? 'Required' : undefined}
                  />
                  <FormField
                    label="Last Name"
                    value={lastName}
                    onChange={setLastName}
                    required
                    error={!lastName.trim() ? 'Required' : undefined}
                  />
                  <FormField label="Middle Name" value={middleName} onChange={setMiddleName} />
                  <FormField label="Username" value={username} onChange={setUsername} placeholder="@username" />
                </div>

                <div className="h-px bg-[#F0F7F0]" />

                <div className="space-y-5">
                  <FormField
                    label="Email Address"
                    value={email}
                    onChange={setEmail}
                    type="email"
                    required
                    placeholder="you@example.com"
                    error={!email.includes('@') ? 'Enter a valid email' : undefined}
                    fullWidth
                  />
                  <FormField
                    label="Phone Number"
                    value={phoneNumber}
                    onChange={setPhoneNumber}
                    type="tel"
                    placeholder="+63 9XX XXX XXXX"
                    fullWidth
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#F0F7F0]">
                  <p className="text-[#9BAD9B] text-xs font-bold">All fields marked * are required</p>
                  <button
                    onClick={handleSave}
                    disabled={!isValid || isSaving}
                    className="flex items-center gap-2.5 px-7 py-3.5 bg-[#4A7C59] text-white font-black rounded-2xl hover:bg-[#7FB069] disabled:opacity-50 transition-all shadow-lg shadow-[#4A7C59]/20 text-sm"
                  >
                    {isSaving
                      ? <><Loader2 size={16} className="animate-spin" /> Saving…</>
                      : <><CheckCircle size={16} /> Save Changes</>
                    }
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'addresses' && (
            <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div className="mb-8">
                <h2 className="text-[#2C3E2E] font-black text-2xl">Pickup Addresses</h2>
                <p className="text-[#9BAD9B] text-sm font-bold mt-1">
                  These addresses are shown to buyers and used for delivery coordination
                </p>
              </div>
              <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] p-8 shadow-sm">
                <AddressManager />
              </div>
            </div>
          )}

          {activeSection === 'orders' && (
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
              <div className="mb-10">
                <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight flex items-center gap-4">
                  Sales History
                  <div className="w-10 h-10 rounded-2xl bg-[#F0F7F0] flex items-center justify-center">
                    <History className="text-[#4A7C59]" size={20} />
                  </div>
                </h2>
                <p className="text-[#9BAD9B] text-sm font-bold mt-1">Manage and track your past sales transactions</p>
              </div>
              <div className="bg-white rounded-[32px] border-2 border-[#F0F7F0] p-10 shadow-sm overflow-hidden">
                <TransactionsView hideHeader />
              </div>
            </div>
          )}

          {activeSection === 'payment' && (
            <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div className="mb-8">
                <h2 className="text-[#2C3E2E] font-black text-2xl">Payment Methods</h2>
                <p className="text-[#9BAD9B] text-sm font-bold mt-1">
                  Manage how you receive payments from buyers
                </p>
              </div>
              <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] p-8 shadow-sm space-y-6">
                <div>
                  <h3 className="text-[#2C3E2E] font-black text-lg mb-2">GCash Integration</h3>
                  <p className="text-[#6B7C6E] text-sm font-medium mb-6">Upload your GCash QR Code so buyers can easily send payments to you.</p>
                  
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-48 h-48 rounded-2xl border-2 border-dashed border-[#D4E8D4] bg-[#F8FAF8] flex flex-col items-center justify-center relative overflow-hidden group">
                      {gcashQrUrl ? (
                        <>
                          <img src={gcashQrUrl} alt="GCash QR" className="w-full h-full object-contain p-2" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer bg-white text-[#4A7C59] px-4 py-2 rounded-xl text-xs font-black shadow-lg">
                              Change QR
                              <input type="file" accept="image/*" className="hidden" onChange={handleQrUpload} disabled={isUploadingQr} />
                            </label>
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-4">
                          <ImageIcon size={32} className="text-[#9BAD9B] mx-auto mb-2" />
                          <p className="text-[#9BAD9B] text-xs font-bold">No QR Code</p>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-3 w-full">
                      <label className="cursor-pointer w-full flex items-center justify-center gap-2 px-6 py-4 bg-[#F0F7F0] text-[#4A7C59] font-black rounded-2xl hover:bg-[#E8F4E8] transition-all border border-[#D4E8D4]">
                        {isUploadingQr ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                        {isUploadingQr ? 'Uploading...' : 'Upload GCash QR'}
                        <input type="file" accept="image/*" className="hidden" onChange={handleQrUpload} disabled={isUploadingQr} />
                      </label>
                      <p className="text-[#9BAD9B] text-[10px] font-bold text-center">Supported formats: JPG, PNG. Max size: 5MB</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div className="mb-8">
                <h2 className="text-[#2C3E2E] font-black text-2xl">Security</h2>
                <p className="text-[#9BAD9B] text-sm font-bold mt-1">Manage your password and account access</p>
              </div>
              <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] p-8 shadow-sm space-y-4">
                <div className="flex items-center justify-between p-5 bg-[#F8FAF8] rounded-2xl border border-[#F0F7F0]">
                  <div>
                    <p className="text-[#2C3E2E] font-black text-sm">Change Password</p>
                    <p className="text-[#9BAD9B] text-xs font-bold mt-0.5">Update your account password</p>
                  </div>
                  <button
                    onClick={() => supabase.auth.resetPasswordForEmail(email).then(() => toast.success('Password reset email sent!'))}
                    className="px-5 py-2.5 border-2 border-[#4A7C59] text-[#4A7C59] text-sm font-black rounded-xl hover:bg-[#4A7C59] hover:text-white transition-all"
                  >
                    Send Reset Link
                  </button>
                </div>

                <div className="flex items-center justify-between p-5 bg-red-50 rounded-2xl border border-red-100">
                  <div>
                    <p className="text-red-700 font-black text-sm">Sign Out Everywhere</p>
                    <p className="text-red-500 text-xs font-bold mt-0.5">Log out of all active sessions</p>
                  </div>
                  <button
                    onClick={() => setShowLogoutConfirm(true)}
                    className="px-5 py-2.5 bg-red-500 text-white text-sm font-black rounded-xl hover:bg-red-600 transition-all"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function FormField({
  label, value, onChange, type = 'text', placeholder, required, error, fullWidth
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean; error?: string; fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? 'col-span-2' : ''}>
      <label className="block text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.15em] mb-2">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-3.5 border-2 rounded-2xl text-sm font-bold text-[#2C3E2E] placeholder-[#D4E8D4] outline-none transition-all focus:shadow-sm ${
          error
            ? 'border-red-200 focus:border-red-400 bg-red-50'
            : 'border-[#E8EDE8] focus:border-[#4A7C59] focus:bg-white bg-[#F8FAF8]'
        }`}
      />
      {error && <p className="text-red-500 text-[10px] font-bold mt-1.5">{error}</p>}
    </div>
  );
}
