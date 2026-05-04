import { useState, useEffect } from 'react';
import { MapPin, Edit, Trash2, Check, Loader2, Plus, X } from 'lucide-react';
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
        // Unset other defaults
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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[#2C3E2E] text-2xl font-bold">Shipping Addresses</h1>
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-all shadow-md font-semibold"
        >
          <Plus size={18} />
          Add New Address
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-[#4A7C59] mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2C3E2E] font-bold text-lg">Add New Address</h3>
            <button onClick={() => setShowAddForm(false)} className="text-[#9BAD9B] hover:text-[#2C3E2E]">
              <X size={20} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Address Label</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Home, Office, Dorm"
                className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Region</label>
                <select
                  value={selectedRegion}
                  onChange={e => setSelectedRegion(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none bg-white transition-all"
                >
                  <option value="">Select Region</option>
                  {regions.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Province</label>
                <select
                  value={selectedProvince}
                  onChange={e => setSelectedProvince(e.target.value)}
                  disabled={!selectedRegion}
                  className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none bg-white transition-all disabled:opacity-50"
                >
                  <option value="">Select Province</option>
                  {provinces.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">City/Mun</label>
                <select
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                  disabled={!selectedProvince}
                  className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none bg-white transition-all disabled:opacity-50"
                >
                  <option value="">Select City</option>
                  {cities.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Barangay</label>
                <select
                  value={selectedBarangay}
                  onChange={e => setSelectedBarangay(e.target.value)}
                  disabled={!selectedCity}
                  className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none bg-white transition-all disabled:opacity-50"
                >
                  <option value="">Select Barangay</option>
                  {barangays.map(b => <option key={b.code} value={b.code}>{b.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Street (Optional)</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House No., Street Name"
                  className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[#6B7C6E] text-xs font-bold uppercase tracking-wider mb-2">Zip Code</label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="0000"
                  className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl focus:border-[#4A7C59] outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 py-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={isDefault}
                onChange={e => setIsDefault(e.target.checked)}
                className="w-5 h-5 accent-[#4A7C59]"
              />
              <label htmlFor="isDefault" className="text-sm text-[#2C3E2E] font-medium">Set as default delivery address</label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className="flex-1 bg-[#4A7C59] text-white py-3.5 rounded-xl font-bold hover:bg-[#7FB069] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Save Address'}
              </button>
              <button
                onClick={() => { setShowAddForm(false); resetForm(); }}
                className="flex-1 bg-[#F8FBF8] text-[#6B7C6E] py-3.5 rounded-xl font-bold border-2 border-[#E8EDE8] hover:border-[#9BAD9B] transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="animate-spin text-[#4A7C59] mb-4" size={40} />
          <p className="text-[#6B7C6E]">Loading your addresses...</p>
        </div>
      ) : addresses.length > 0 ? (
        <div className="grid gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className={`bg-white rounded-2xl p-6 border-2 transition-all flex items-start justify-between ${addr.is_default ? 'border-[#4A7C59] shadow-md ring-2 ring-[#4A7C59]/10' : 'border-[#E8EDE8] hover:border-[#9BAD9B]'}`}>
              <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${addr.is_default ? 'bg-[#4A7C59] text-white' : 'bg-[#F0F7F0] text-[#4A7C59]'}`}>
                  <MapPin size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-[#2C3E2E]">{addr.label}</span>
                    {addr.is_default && (
                      <span className="px-2 py-0.5 bg-[#4A7C59] text-white text-[10px] font-black uppercase rounded-md tracking-tighter">Default</span>
                    )}
                  </div>
                  <p className="text-[#6B7C6E] text-sm leading-relaxed max-w-md">{addr.full_address}</p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {!addr.is_default && (
                  <button 
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-[10px] font-bold text-[#4A7C59] uppercase hover:underline"
                  >
                    Set as Default
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(addr.id)}
                  className="text-[10px] font-bold text-red-500 uppercase hover:underline text-right"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#F8FBF8] rounded-3xl border-2 border-dashed border-[#E8EDE8]">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <MapPin size={32} className="text-[#9BAD9B]" />
          </div>
          <h3 className="text-[#2C3E2E] font-bold text-lg mb-1">No Addresses Saved</h3>
          <p className="text-[#6B7C6E] text-sm mb-6 max-w-xs mx-auto">Add a shipping address to enjoy faster checkout for your fresh local goods.</p>
          <button 
            onClick={() => setShowAddForm(true)}
            className="px-6 py-3 bg-[#4A7C59] text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            Add First Address
          </button>
        </div>
      )}
    </div>
  );
}
