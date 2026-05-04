import { useState, useEffect } from 'react';
import { MapPin, Edit, Trash2, Check, Loader2, Plus, X, Globe, Building2, Landmark, Home, Map } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import { fetchRegions, fetchProvinces, fetchCities, fetchBarangays, PSGCRegion, PSGCProvince, PSGCCity, PSGCBarangay } from '../utils/locationUtils';
import { toast } from 'sonner';

export interface Address {
  id: string;
  label: string;
  full_address: string;
  region: string;
  province: string;
  city: string;
  barangay: string;
  street?: string;
  zip_code?: string;
  is_default: boolean;
}

interface AddressManagerProps {
  onAddressChange?: () => void;
}

export function AddressManager({ onAddressChange }: AddressManagerProps) {
  const { userId } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [label, setLabel] = useState('Home');
  const [regions, setRegions] = useState<PSGCRegion[]>([]);
  const [provinces, setProvinces] = useState<PSGCProvince[]>([]);
  const [cities, setCities] = useState<PSGCCity[]>([]);
  const [barangays, setBarangays] = useState<PSGCBarangay[]>([]);
  
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedBarangay, setSelectedBarangay] = useState('');
  const [street, setStreet] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const loadAddresses = async () => {
    if (!userId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false });

    if (!error && data) {
      setAddresses(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAddresses();
  }, [userId]);

  useEffect(() => {
    if (showAddForm) {
      fetchRegions().then(setRegions).catch(() => toast.error('Failed to load regions'));
    }
  }, [showAddForm]);

  useEffect(() => {
    if (selectedRegion) {
      setProvinces([]);
      setCities([]);
      setBarangays([]);
      fetchProvinces(selectedRegion).then(setProvinces);
    }
  }, [selectedRegion]);

  useEffect(() => {
    if (selectedProvince) {
      setCities([]);
      setBarangays([]);
      fetchCities(selectedProvince).then(setCities);
    }
  }, [selectedProvince]);

  useEffect(() => {
    if (selectedCity) {
      setBarangays([]);
      fetchBarangays(selectedCity).then(setBarangays);
    }
  }, [selectedCity]);

  const handleSave = async () => {
    if (!userId) return;
    if (!selectedRegion || !selectedProvince || !selectedCity || !selectedBarangay || !label) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const regionName = regions.find(r => r.code === selectedRegion)?.name || '';
      const provinceName = provinces.find(p => p.code === selectedProvince)?.name || '';
      const cityName = cities.find(c => c.code === selectedCity)?.name || '';
      const barangayName = barangays.find(b => b.code === selectedBarangay)?.name || '';
      const fullAddress = `${street ? street + ', ' : ''}${barangayName}, ${cityName}, ${provinceName}, ${regionName} ${zipCode}`;

      if (isDefault) {
        await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
      }

      const { error } = await supabase.from('addresses').insert({
        user_id: userId,
        label,
        region: regionName,
        province: provinceName,
        city: cityName,
        barangay: barangayName,
        street,
        zip_code: zipCode,
        full_address: fullAddress,
        is_default: isDefault || addresses.length === 0
      });

      if (error) throw error;

      toast.success('Address added successfully');
      setShowAddForm(false);
      resetForm();
      loadAddresses();
      onAddressChange?.();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add address');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setLabel('Home');
    setSelectedRegion('');
    setSelectedProvince('');
    setSelectedCity('');
    setSelectedBarangay('');
    setStreet('');
    setZipCode('');
    setIsDefault(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    
    const { error } = await supabase.from('addresses').delete().eq('id', id);
    if (!error) {
      toast.success('Address deleted');
      loadAddresses();
      onAddressChange?.();
    } else {
      toast.error('Failed to delete address');
    }
  };

  const handleSetDefault = async (id: string) => {
    if (!userId) return;
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
    const { error } = await supabase.from('addresses').update({ is_default: true }).eq('id', id);
    
    if (!error) {
      toast.success('Default address updated');
      loadAddresses();
      onAddressChange?.();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between border-b border-[#F0F7F0] pb-6">
        <div>
          <h2 className="text-[#2C3E2E] text-2xl font-black tracking-tight">Delivery Addresses</h2>
          <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-1">Where should we deliver your fresh goods?</p>
        </div>
        {!showAddForm && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#7FB069] transition-all shadow-lg shadow-[#4A7C59]/20 font-black text-sm"
          >
            <Plus size={20} />
            Add New
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-white rounded-[32px] p-8 border-2 border-[#4A7C59] shadow-2xl space-y-6 relative overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#4A7C59]/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#F0F7F0] rounded-xl flex items-center justify-center text-[#4A7C59]">
                <Map size={20} />
              </div>
              <h3 className="text-[#2C3E2E] font-black text-lg">Add New Address</h3>
            </div>
            <button onClick={() => setShowAddForm(false)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#F8FBF8] text-[#9BAD9B] hover:text-red-500 hover:bg-red-50 transition-all">
              <X size={20} />
            </button>
          </div>
          
          <div className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">Address Label</label>
              <div className="grid grid-cols-4 gap-2">
                {['Home', 'Office', 'Farm', 'Other'].map(l => (
                  <button 
                    key={l}
                    onClick={() => setLabel(l)}
                    className={`py-2.5 rounded-xl text-xs font-black transition-all border-2 ${label === l ? 'bg-[#4A7C59] border-[#4A7C59] text-white shadow-lg shadow-[#4A7C59]/20' : 'bg-white border-[#E8EDE8] text-[#6B7C6E] hover:border-[#4A7C59]'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {label === 'Other' && (
                <input
                  type="text"
                  placeholder="Custom Label (e.g. Dorm, Gym)"
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full mt-2 px-5 py-3 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none text-sm font-bold"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">Region</label>
                <div className="relative">
                  <select
                    value={selectedRegion}
                    onChange={e => setSelectedRegion(e.target.value)}
                    className="w-full px-5 py-4 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none transition-all text-sm font-bold appearance-none"
                  >
                    <option value="">Select Region</option>
                    {regions.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}
                  </select>
                  <Globe size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">Province</label>
                <div className="relative">
                  <select
                    value={selectedProvince}
                    onChange={e => setSelectedProvince(e.target.value)}
                    disabled={!selectedRegion}
                    className="w-full px-5 py-4 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none transition-all text-sm font-bold appearance-none disabled:opacity-50"
                  >
                    <option value="">Select Province</option>
                    {provinces.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                  </select>
                  <Building2 size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">City/Municipality</label>
                <div className="relative">
                  <select
                    value={selectedCity}
                    onChange={e => setSelectedCity(e.target.value)}
                    disabled={!selectedProvince}
                    className="w-full px-5 py-4 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none transition-all text-sm font-bold appearance-none disabled:opacity-50"
                  >
                    <option value="">Select City</option>
                    {cities.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                  <Landmark size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">Barangay</label>
                <div className="relative">
                  <select
                    value={selectedBarangay}
                    onChange={e => setSelectedBarangay(e.target.value)}
                    disabled={!selectedCity}
                    className="w-full px-5 py-4 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none transition-all text-sm font-bold appearance-none disabled:opacity-50"
                  >
                    <option value="">Select Barangay</option>
                    {barangays.map(b => <option key={b.code} value={b.code}>{b.name}</option>)}
                  </select>
                  <MapPin size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">Street / House No.</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Unit 123, Agrikultivate St."
                  className="w-full px-5 py-4 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none transition-all text-sm font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] ml-1">Zip Code</label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="0000"
                  className="w-full px-5 py-4 border-2 border-[#E8EDE8] rounded-2xl focus:border-[#4A7C59] bg-[#F8FAF8] outline-none transition-all text-sm font-bold"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 py-2">
              <button 
                onClick={() => setIsDefault(!isDefault)}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isDefault ? 'bg-[#4A7C59] border-[#4A7C59]' : 'border-[#E8EDE8] bg-white'}`}
              >
                {isDefault && <Check size={14} className="text-white" />}
              </button>
              <label onClick={() => setIsDefault(!isDefault)} className="text-xs text-[#2C3E2E] font-black cursor-pointer select-none">Set as default delivery address</label>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className="flex-1 bg-[#4A7C59] text-white py-4 rounded-2xl font-black hover:bg-[#7FB069] transition-all shadow-xl shadow-[#4A7C59]/20 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <><Check size={20} /> Save Address</>}
              </button>
              <button
                onClick={() => { setShowAddForm(false); resetForm(); }}
                className="flex-1 bg-[#F8FBF8] text-[#9BAD9B] py-4 rounded-2xl font-black border-2 border-[#E8EDE8] hover:border-[#9BAD9B] hover:bg-white transition-all text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="relative">
            <Loader2 className="animate-spin text-[#4A7C59]" size={48} />
            <div className="absolute inset-0 flex items-center justify-center">
              <MapPin size={16} className="text-[#4A7C59]" />
            </div>
          </div>
          <p className="text-[#9BAD9B] text-xs font-black uppercase tracking-widest mt-6">Loading addresses...</p>
        </div>
      ) : addresses.length > 0 ? (
        <div className="grid gap-6">
          {addresses.map((addr) => (
            <div 
              key={addr.id} 
              className={`bg-white rounded-[28px] p-8 border-2 transition-all flex items-center justify-between group overflow-hidden relative ${
                addr.is_default 
                  ? 'border-[#4A7C59] shadow-2xl shadow-[#4A7C59]/5' 
                  : 'border-[#F0F7F0] hover:border-[#4A7C59]/30'
              }`}
            >
              {addr.is_default && (
                <div className="absolute top-0 right-0">
                  <div className="bg-[#4A7C59] text-white text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl shadow-sm">
                    Default
                  </div>
                </div>
              )}
              
              <div className="flex gap-6 items-center">
                <div className={`w-16 h-16 rounded-[20px] flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                  addr.is_default 
                    ? 'bg-[#4A7C59] text-white shadow-lg shadow-[#4A7C59]/20' 
                    : 'bg-[#F8FAF8] text-[#4A7C59] border-2 border-[#F0F7F0]'
                }`}>
                  {addr.label === 'Home' ? <Home size={28} /> : 
                   addr.label === 'Office' ? <Building2 size={28} /> : 
                   <MapPin size={28} />}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="font-black text-[#2C3E2E] text-lg tracking-tight">{addr.label}</span>
                  </div>
                  <p className="text-[#6B7C6E] text-sm leading-relaxed max-w-md font-medium">{addr.full_address}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {!addr.is_default && (
                  <button 
                    onClick={() => handleSetDefault(addr.id)}
                    className="px-4 py-2 text-[10px] font-black text-[#4A7C59] uppercase tracking-widest bg-[#F0F7F0] rounded-xl hover:bg-[#4A7C59] hover:text-white transition-all"
                  >
                    Set Default
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(addr.id)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-[#F0F7F0] shadow-inner">
          <div className="w-24 h-24 bg-[#F8FAF8] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-[#F0F7F0]">
            <MapPin size={40} className="text-[#D4E8D4]" />
          </div>
          <h3 className="text-[#2C3E2E] font-black text-xl mb-2">No addresses saved yet</h3>
          <p className="text-[#9BAD9B] text-sm mb-8 max-w-xs mx-auto font-medium">Add your shipping addresses now for a faster checkout experience.</p>
          <button 
            onClick={() => setShowAddForm(true)}
            className="px-8 py-4 bg-[#4A7C59] text-white rounded-[20px] font-black hover:shadow-2xl hover:shadow-[#4A7C59]/30 hover:-translate-y-1 transition-all active:scale-95"
          >
            Add My First Address
          </button>
        </div>
      )}
    </div>
  );
}
