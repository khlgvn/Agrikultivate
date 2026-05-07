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
  onLogout,
}: SellerProfileDetailPageProps) {
  const { userId } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingPayment, setIsSavingPayment] = useState(false);

  const [firstName, setFirstName]   = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName]     = useState('');
  const [username, setUsername]     = useState('');
  const [email, setEmail]           = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [gcashQrUrl, setGcashQrUrl] = useState<string | null>(null);
  const [gcashNumber, setGcashNumber] = useState<string>('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [pendingQrFile, setPendingQrFile] = useState<File | null>(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | null>(null);
  const [isUploadingQr, setIsUploadingQr] = useState(false);

  useEffect(() => {
    if (!userId) return;
    supabase.from('users')
      .select('first_name, middle_name, last_name, username, email, phone_number, gcash_qr_url, gcash_number, profile_picture')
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
        setGcashNumber(data.gcash_number || '');
        setAvatarUrl(data.profile_picture || null);
      });
  }, [userId, userEmail]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      if (qrPreviewUrl) URL.revokeObjectURL(qrPreviewUrl);
    };
  }, [avatarPreviewUrl, qrPreviewUrl]);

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
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      setAvatarPreviewUrl(null);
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
      last_name: lastName, username, email, phone_number: phoneNumber, gcash_number: gcashNumber,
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
    if (!file) return;

    if (qrPreviewUrl) URL.revokeObjectURL(qrPreviewUrl);
    setPendingQrFile(file);
    setQrPreviewUrl(URL.createObjectURL(file));
  };

  const saveQrCode = async () => {
    if (!pendingQrFile || !userId) return;

    setIsUploadingQr(true);
    try {
      const fileExt = pendingQrFile.name.split('.').pop();
      const fileName = `${userId}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('gcash-qr')
        .upload(fileName, pendingQrFile, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('gcash-qr').getPublicUrl(fileName);
      const url = `${data.publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase.from('users').update({ gcash_qr_url: url }).eq('id', userId);
      if (updateError) throw updateError;

      setGcashQrUrl(url);
      setPendingQrFile(null);
      if (qrPreviewUrl) URL.revokeObjectURL(qrPreviewUrl);
      setQrPreviewUrl(null);
      toast.success('GCash QR Code uploaded successfully!');
    } catch (err: any) {
      toast.error('Failed to upload QR code');
      console.error(err);
    } finally {
      setIsUploadingQr(false);
    }
  };

  const handleSavePayment = async () => {
    if (!userId) return;
    setIsSavingPayment(true);
    try {
      const { error } = await supabase.from('users').update({ gcash_number: gcashNumber }).eq('id', userId);
      if (error) throw error;
      toast.success('Payment settings saved!');
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to save payment settings');
    } finally {
      setIsSavingPayment(false);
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
              <div className="bg-white rounded-4xl border-2 border-[#F0F7F0] p-10 shadow-sm overflow-hidden">
                <TransactionsView hideHeader />
              </div>
            </div>
          )}

          {activeSection === 'payment' && (
            <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div className="mb-10">
                <h2 className="text-[#2C3E2E] font-black text-3xl tracking-tight">Payment Methods</h2>
                <p className="text-[#9BAD9B] text-sm font-bold mt-1">
                  Manage how you receive payments from your customers
                </p>
              </div>
              
              <div className="space-y-6">
                {/* GCash Card */}
                <div className="bg-white rounded-[32px] border-2 border-[#F0F7F0] p-10 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#007DFE]/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform group-hover:scale-110 duration-700" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-[#007DFE] rounded-2xl flex items-center justify-center shadow-lg shadow-[#007DFE]/20">
                        <CreditCard size={28} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-[#2C3E2E] font-black text-xl">GCash Settings</h3>
                        <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-0.5">Primary Mobile Payment</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      {/* QR Section */}
                      <div className="space-y-4">
                        <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] mb-4">Merchant QR Code</p>
                        <div className="aspect-square w-full max-w-[200px] mx-auto rounded-3xl border-2 border-dashed border-[#D4E8D4] bg-[#F8FAF8] flex flex-col items-center justify-center relative overflow-hidden group/qr transition-all hover:border-[#007DFE]/40 hover:bg-[#007DFE]/5">
                          {qrPreviewUrl ? (
                            <img src={qrPreviewUrl} alt="GCash QR preview" className="w-full h-full object-contain p-4" />
                          ) : gcashQrUrl ? (
                            <>
                              <img src={gcashQrUrl} alt="GCash QR" className="w-full h-full object-contain p-4" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/qr:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                <label className="cursor-pointer bg-white text-[#007DFE] px-5 py-2.5 rounded-xl text-[10px] font-black shadow-xl uppercase tracking-widest hover:scale-105 transition-transform">
                                  Replace QR
                                  <input type="file" accept="image/*" className="hidden" onChange={handleQrUpload} disabled={isUploadingQr} />
                                </label>
                              </div>
                            </>
                          ) : (
                            <div className="text-center p-6 flex flex-col items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#9BAD9B] shadow-sm">
                                <ImageIcon size={24} />
                              </div>
                              <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest leading-tight">No QR Uploaded</p>
                            </div>
                          )}
                        </div>
                        <label className="cursor-pointer w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-white text-[#007DFE] font-black text-xs rounded-2xl border-2 border-[#007DFE]/10 hover:border-[#007DFE]/30 hover:bg-[#007DFE]/5 transition-all uppercase tracking-widest">
                          <Upload size={14} />
                          {pendingQrFile ? 'Change Preview' : 'Select QR Image'}
                          <input type="file" accept="image/*" className="hidden" onChange={handleQrUpload} disabled={isUploadingQr} />
                        </label>
                      </div>

                      {/* Number Section */}
                      <div className="flex flex-col">
                        <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] mb-4">Account Details</p>
                        <div className="space-y-6 flex-1">
                          <FormField
                            label="GCash Mobile Number"
                            value={gcashNumber}
                            onChange={setGcashNumber}
                            type="tel"
                            placeholder="09XX XXX XXXX"
                            fullWidth
                          />
                          <div className="p-5 bg-[#F8FAF8] rounded-2xl border border-[#F0F7F0]">
                            <p className="text-[#9BAD9B] text-[10px] font-bold leading-relaxed">
                              Buyers will see this QR code and number during checkout. Ensure your GCash account is active and verified.
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-8 space-y-3">
                          <button
                            onClick={handleSavePayment}
                            disabled={isSavingPayment}
                            className="w-full flex items-center justify-center gap-3 py-4 bg-[#007DFE] text-white font-black rounded-2xl shadow-xl shadow-[#007DFE]/20 hover:bg-[#0069D9] disabled:opacity-50 transition-all text-xs uppercase tracking-widest"
                          >
                            {isSavingPayment ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            Save All Settings
                          </button>
                          {pendingQrFile && (
                            <button
                              onClick={saveQrCode}
                              disabled={isUploadingQr}
                              className="w-full flex items-center justify-center gap-3 py-4 bg-[#4A7C59] text-white font-black rounded-2xl shadow-xl shadow-[#4A7C59]/20 hover:bg-[#3D6649] transition-all text-xs uppercase tracking-widest"
                            >
                              {isUploadingQr ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                              Upload New QR Now
                            </button>
                          )}
                        </div>
                      </div>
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
