import { useEffect, useState } from 'react';
import {
  ArrowLeft, User, MapPin, Package, Shield, Bell,
  ChevronRight, CheckCircle, Loader2, Camera, LogOut
} from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { AddressManager } from './AddressManager';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { MyPurchasesPage } from './MyPurchasesPage';

interface BuyerProfilePageProps {
  userEmail: string;
  onClose: () => void;
  profilePicture?: string;
  onProfilePictureChange?: (picture: string) => void;
  fullName?: string;
  onFullNameChange?: (name: string) => void;
}

const SECTIONS = [
  { id: 'account',      label: 'Personal Info',   icon: User,       desc: 'Name, email, phone' },
  { id: 'addresses',    label: 'Shipping Address', icon: MapPin,     desc: 'Manage deliveries' },
  { id: 'orders',       label: 'My Orders',       icon: Package,    desc: 'Purchase history' },
  { id: 'security',     label: 'Security',        icon: Shield,     desc: 'Password & access' },
  { id: 'notifications', label: 'Notifications',   icon: Bell,       desc: 'Update preferences' },
];

export function BuyerProfilePage({
  userEmail,
  onClose,
  profilePicture,
  onProfilePictureChange,
  onFullNameChange,
}: BuyerProfilePageProps) {
  const { userId, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [isSaving, setIsSaving] = useState(false);

  const [firstName, setFirstName]   = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName]     = useState('');
  const [username, setUsername]     = useState('');
  const [email, setEmail]           = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profilePicture || null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  useEffect(() => {
    setAvatarUrl(profilePicture || null);
  }, [profilePicture]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    };
  }, [avatarPreviewUrl]);

  useEffect(() => {
    if (!userId) return;
    supabase.from('users')
      .select('first_name, middle_name, last_name, username, email, phone_number, profile_picture')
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
        setAvatarUrl(data.profile_picture || null);
      });
  }, [userId, userEmail]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    setPendingAvatarFile(file);
    setAvatarPreviewUrl(URL.createObjectURL(file));
  };

  const saveAvatar = async () => {
    if (!pendingAvatarFile || !userId) return;

    setIsUploadingAvatar(true);
    try {
      const fileExt = pendingAvatarFile.name.split('.').pop();
      const fileName = `${userId}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(filePath, pendingAvatarFile);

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
      setPendingAvatarFile(null);
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
      setAvatarPreviewUrl(null);
      onProfilePictureChange?.(publicUrl);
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
      name: full_name, 
      first_name: firstName, 
      middle_name: middleName,
      last_name: lastName, 
      username, 
      email, 
      phone_number: phoneNumber,
    }).eq('id', userId);

    if (!error) {
      await supabase.auth.updateUser({ email, data: { full_name, first_name: firstName } });
      onFullNameChange?.(full_name);
      toast.success('Profile updated successfully!');
    } else {
      toast.error('Failed to save. Try again.');
    }
    setIsSaving(false);
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  const displayName = [firstName, lastName].filter(Boolean).join(' ') || email.split('@')[0];

  return (
    <div className="min-h-screen bg-[#F5F7F5] flex flex-col animate-in fade-in duration-500">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); handleLogout(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* ── Top bar ── */}
      <div className="bg-[#2C3E2E] px-8 py-5 flex items-center justify-between shrink-0 shadow-lg relative z-30">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all group"
          >
            <ArrowLeft size={18} className="text-white group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <h1 className="text-white font-black text-lg tracking-tight">Settings</h1>
            <p className="text-white/50 text-[10px] font-black uppercase tracking-[0.2em]">Personal Account</p>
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
        <aside className="w-80 shrink-0 bg-white border-r border-[#E8EDE8] flex flex-col overflow-y-auto custom-scrollbar relative z-20 shadow-xl shadow-black/5">
          {/* Profile summary */}
          <div className="p-10 border-b border-[#F0F7F0]">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <Avatar className="w-32 h-32 border-[6px] border-[#4A7C59]/10 shadow-2xl transition-transform hover:scale-105 duration-500">
                  {avatarPreviewUrl ? (
                    <img src={avatarPreviewUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <AvatarFallback className="bg-linear-to-br from-[#2C3E2E] to-[#4A7C59] text-white text-4xl font-black">
                      {getInitials(displayName)}
                    </AvatarFallback>
                  )}
                </Avatar>
                <label className="absolute bottom-1 right-1 w-10 h-10 bg-[#4A7C59] rounded-xl flex items-center justify-center border-4 border-white shadow-lg hover:bg-[#7FB069] transition-all cursor-pointer hover:rotate-12 active:scale-95">
                  <Camera size={16} className="text-white" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploadingAvatar} />
                </label>
              </div>
              {pendingAvatarFile && (
                <div className="w-full max-w-[240px] mb-6 rounded-3xl overflow-hidden border-2 border-[#D4E8D4] bg-white shadow-xl animate-in zoom-in-95 duration-300">
                  <div className="px-4 py-2.5 bg-[#F8FBF8] border-b border-[#E8EDE8] flex items-center justify-between">
                    <p className="text-[#2C3E2E] text-[10px] font-black uppercase tracking-widest">New Photo</p>
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E8C547]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E8C547] opacity-40" />
                    </div>
                  </div>
                  <div className="p-4 flex flex-col gap-3">
                    <div className="aspect-square rounded-2xl overflow-hidden border border-[#F0F7F0]">
                      <img src={avatarPreviewUrl || ''} alt="Avatar preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
                          setPendingAvatarFile(null);
                          setAvatarPreviewUrl(null);
                        }}
                        className="flex-1 px-3 py-2.5 rounded-xl border-2 border-[#E8EDE8] text-[#6B7C6E] text-xs font-black hover:bg-[#F8FBF8] transition-colors"
                      >
                        Discard
                      </button>
                      <button
                        onClick={saveAvatar}
                        disabled={isUploadingAvatar}
                        className="flex-1 px-3 py-2.5 rounded-xl bg-[#4A7C59] text-white text-xs font-black disabled:opacity-60 inline-flex items-center justify-center gap-2 shadow-lg shadow-[#4A7C59]/20"
                      >
                        {isUploadingAvatar ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}
              <p className="text-[#2C3E2E] font-black text-xl leading-tight tracking-tight">{displayName}</p>
              <p className="text-[#4A7C59] text-[10px] font-black uppercase tracking-[0.2em] mt-2 bg-[#F0F7F0] px-3 py-1 rounded-full">Buyer Account</p>
              <p className="text-[#9BAD9B] text-xs mt-3 font-medium">{email}</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-5 space-y-1.5">
            <p className="text-[#9BAD9B] text-[9px] font-black uppercase tracking-[0.2em] px-4 mb-4">Settings Menu</p>
            {SECTIONS.map(({ id, label, icon: Icon, desc }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveSection(id)}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all text-left group ${
                    isActive
                      ? 'bg-[#4A7C59] shadow-xl shadow-[#4A7C59]/20'
                      : 'hover:bg-[#F8FBF8]'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    isActive ? 'bg-white/20' : 'bg-[#F0F7F0] group-hover:bg-[#E8F4E8]'
                  }`}>
                    <Icon size={20} className={isActive ? 'text-white' : 'text-[#4A7C59]'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-black ${isActive ? 'text-white' : 'text-[#2C3E2E]'}`}>{label}</p>
                    <p className={`text-[10px] font-bold ${isActive ? 'text-white/60' : 'text-[#9BAD9B]'}`}>{desc}</p>
                  </div>
                  <ChevronRight size={16} className={`transition-all ${isActive ? 'text-white/60 translate-x-1' : 'text-[#D4E8D4] group-hover:text-[#9BAD9B]'}`} />
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── Content ── */}
        <main className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-[#F5F7F5]">
          <div className="max-w-3xl mx-auto">
            {activeSection === 'account' && (
              <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="mb-10">
                  <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight">Personal Information</h2>
                  <p className="text-[#9BAD9B] text-sm font-bold mt-1">Update your identity and contact details for better service</p>
                </div>

                <div className="bg-white rounded-4xl border-2 border-[#F0F7F0] p-10 shadow-sm space-y-8">
                  <div className="grid grid-cols-2 gap-6">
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

                  <div className="space-y-6">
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

                  <div className="flex items-center justify-between pt-6 border-t border-[#F0F7F0]">
                    <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest">All fields marked * are required</p>
                    <button
                      onClick={handleSave}
                      disabled={!isValid || isSaving}
                      className="flex items-center gap-3 px-8 py-4 bg-[#4A7C59] text-white font-black rounded-2xl hover:bg-[#7FB069] disabled:opacity-50 transition-all shadow-xl shadow-[#4A7C59]/20 text-sm"
                    >
                      {isSaving
                        ? <><Loader2 size={18} className="animate-spin" /> Saving…</>
                        : <><CheckCircle size={18} /> Save Changes</>
                      }
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'addresses' && (
              <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="mb-10">
                  <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight">Shipping Addresses</h2>
                  <p className="text-[#9BAD9B] text-sm font-bold mt-1">Manage where your fresh goods are delivered</p>
                </div>
                <div className="bg-white rounded-4xl border-2 border-[#F0F7F0] p-10 shadow-sm">
                  <AddressManager />
                </div>
              </div>
            )}
            
            {activeSection === 'orders' && (
              <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="mb-10">
                  <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight">My Orders</h2>
                  <p className="text-[#9BAD9B] text-sm font-bold mt-1">View and manage your purchase history</p>
                </div>
                <div className="bg-white rounded-4xl border-2 border-[#F0F7F0] p-10 shadow-sm overflow-hidden">
                  <MyPurchasesPage hideHeader />
                </div>
              </div>
            )}

            {activeSection === 'security' && (
              <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="mb-10">
                  <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight">Security & Privacy</h2>
                  <p className="text-[#9BAD9B] text-sm font-bold mt-1">Keep your account safe and secure</p>
                </div>
                <div className="bg-white rounded-4xl border-2 border-[#F0F7F0] p-10 shadow-sm space-y-5">
                  <div className="flex items-center justify-between p-6 bg-[#F8FAF8] rounded-2xl border-2 border-[#F0F7F0] group hover:border-[#4A7C59] transition-all">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-[#4A7C59] shadow-sm">
                        <Shield size={22} />
                      </div>
                      <div>
                        <p className="text-[#2C3E2E] font-black text-base">Change Password</p>
                        <p className="text-[#9BAD9B] text-xs font-bold mt-0.5">Protect your account with a strong password</p>
                      </div>
                    </div>
                    <button
                      onClick={() => supabase.auth.resetPasswordForEmail(email).then(() => toast.success('Password reset email sent!'))}
                      className="px-6 py-3 border-2 border-[#4A7C59] text-[#4A7C59] text-xs font-black rounded-xl hover:bg-[#4A7C59] hover:text-white transition-all uppercase tracking-widest"
                    >
                      Update
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-6 bg-red-50 rounded-2xl border-2 border-red-100 group hover:border-red-200 transition-all">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-red-500 shadow-sm">
                        <LogOut size={22} />
                      </div>
                      <div>
                        <p className="text-red-700 font-black text-base">Sign Out Everywhere</p>
                        <p className="text-red-500 text-xs font-bold mt-0.5">Disconnect from all devices and sessions</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowLogoutConfirm(true)}
                      className="px-6 py-3 bg-red-500 text-white text-xs font-black rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 uppercase tracking-widest"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="mb-10">
                  <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight">Notifications</h2>
                  <p className="text-[#9BAD9B] text-sm font-bold mt-1">Control how and when we reach you</p>
                </div>
                <div className="bg-white rounded-4xl border-2 border-[#F0F7F0] p-10 shadow-sm">
                   <div className="flex flex-col items-center justify-center py-10 opacity-50">
                      <Bell size={48} className="text-[#9BAD9B] mb-4" />
                      <p className="text-[#2C3E2E] font-bold text-lg">Notification settings coming soon</p>
                      <p className="text-[#9BAD9B] text-sm">We're working on giving you more control over your alerts.</p>
                   </div>
                </div>
              </div>
            )}
          </div>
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
      <label className="block text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] mb-2.5 ml-1">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-5 py-4 border-2 rounded-2xl text-sm font-bold text-[#2C3E2E] placeholder-[#D4E8D4] outline-none transition-all focus:shadow-sm ${
          error
            ? 'border-red-200 focus:border-red-400 bg-red-50'
            : 'border-[#E8EDE8] focus:border-[#4A7C59] focus:bg-white bg-[#F8FAF8]'
        }`}
      />
      {error && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1">{error}</p>}
    </div>
  );
}