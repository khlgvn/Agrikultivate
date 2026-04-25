import { useState } from 'react';
import { MapPin, Edit, Trash2 } from 'lucide-react';

export interface Address {
  id: string;
  label: string;
  fullAddress: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

interface AddressManagerProps {
  addresses: Address[];
  onAddAddress: (address: Omit<Address, 'id'>) => void;
  onEditAddress?: (id: string, address: Partial<Address>) => void;
  onDeleteAddress?: (id: string) => void;
  onSetDefault?: (id: string) => void;
}

export function AddressManager({ addresses, onAddAddress, onEditAddress, onDeleteAddress, onSetDefault }: AddressManagerProps) {
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState<Omit<Address, 'id'>>({ label: '', fullAddress: '', isDefault: false });

  const handleSaveAddress = () => {
    if (newAddress.label && newAddress.fullAddress) {
      // NOTE: Here you would ideally fetch the lat/lng from Google Maps Places API 
      // before calling onAddAddress.
      onAddAddress(newAddress);
      setNewAddress({ label: '', fullAddress: '', isDefault: false });
      setShowAddAddressForm(false);
    }
  };

  const handleCancelAddAddress = () => {
    setNewAddress({ label: '', fullAddress: '', isDefault: false });
    setShowAddAddressForm(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[#2C3E2E] text-2xl">Shipping Addresses</h1>
        <button 
          onClick={() => setShowAddAddressForm(true)}
          className="px-4 py-2 bg-[#4A7C59] text-white rounded-lg hover:bg-[#7FB069] transition-colors border-2 border-[#4A7C59]"
        >
          + Add New Address
        </button>
      </div>

      {/* Add New Address Form */}
      {showAddAddressForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-4 border-2 border-[#4A7C59]">
          <h3 className="text-[#2C3E2E] mb-4">Add New Address</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[#6B7C6E] text-sm mb-2">Address Label</label>
              <input
                type="text"
                value={newAddress.label}
                onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                placeholder="e.g., Home, Dorm, Office"
                className="w-full px-4 py-3 border-2 border-[#A8D5BA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A7C59] text-[#2C3E2E]"
              />
            </div>
            <div>
              <label className="block text-[#6B7C6E] text-sm mb-2">Full Address</label>
              {/* Replace this textarea with Google Places Autocomplete input */}
              <textarea
                value={newAddress.fullAddress}
                onChange={(e) => setNewAddress({ ...newAddress, fullAddress: e.target.value })}
                placeholder="Search location (Google Maps Autocomplete)"
                rows={3}
                className="w-full px-4 py-3 border-2 border-[#A8D5BA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A7C59] text-[#2C3E2E]"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="defaultAddress"
                checked={newAddress.isDefault}
                onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                className="w-4 h-4 text-[#4A7C59] border-gray-300 rounded focus:ring-[#4A7C59]"
              />
              <label htmlFor="defaultAddress" className="text-[#6B7C6E] text-sm">Set as default address</label>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSaveAddress}
                className="flex-1 px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors"
              >
                Save Address
              </button>
              <button
                onClick={handleCancelAddAddress}
                className="flex-1 px-6 py-3 bg-[#F5F1E8] text-[#2C3E2E] rounded-xl hover:bg-[#A8D5BA] transition-colors border-2 border-[#A8D5BA]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {addresses.map((addr) => (
          <div key={addr.id} className="bg-white rounded-2xl p-6 flex items-center justify-between shadow-sm border-2 border-[#A8D5BA]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#E8C547] rounded-xl flex items-center justify-center border-2 border-[#4A7C59]">
                <MapPin size={24} className="text-[#2C3E2E]" />
              </div>
              <div>
                <p className="text-[#2C3E2E] mb-1 font-semibold">{addr.label}</p>
                <p className="text-[#6B7C6E] text-sm">{addr.fullAddress}</p>
                {addr.isDefault && (
                  <span className="inline-block mt-1 px-2 py-0.5 bg-[#E8C547] text-[#2C3E2E] rounded text-xs border border-[#4A7C59] font-medium">
                    Default
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!addr.isDefault && onSetDefault && (
                <button 
                  onClick={() => onSetDefault(addr.id)}
                  className="px-3 py-1.5 text-xs text-[#4A7C59] border border-[#4A7C59] hover:bg-[#F5F1E8] rounded-lg transition-colors"
                >
                  Set Default
                </button>
              )}
              {onDeleteAddress && (
                <button 
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this address?')) {
                      onDeleteAddress(addr.id);
                    }
                  }}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Address"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
        {addresses.length === 0 && !showAddAddressForm && (
          <div className="text-center py-10 bg-[#F5F1E8] rounded-2xl border-2 border-dashed border-[#A8D5BA]">
            <MapPin size={32} className="mx-auto text-[#6B7C6E] mb-3" />
            <p className="text-[#2C3E2E] font-medium">No saved addresses</p>
            <p className="text-[#6B7C6E] text-sm mt-1">Add an address to make checkout faster.</p>
          </div>
        )}
      </div>
    </div>
  );
}
