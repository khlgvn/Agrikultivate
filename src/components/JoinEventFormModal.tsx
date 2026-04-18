import { useState } from 'react';
import { X, Store, User, Phone, Mail, FileText, Package } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface JoinEventFormModalProps {
  eventName: string;
  onClose: () => void;
  onConfirm: (formData: BusinessFormData) => void;
}

export interface BusinessFormData {
  businessName: string;
  ownerName: string;
  contactNumber: string;
  email: string;
  businessDescription: string;
  productsServices: string;
  boothSize: string;
}

export function JoinEventFormModal({ eventName, onClose, onConfirm }: JoinEventFormModalProps) {
  const [formData, setFormData] = useState<BusinessFormData>({
    businessName: '',
    ownerName: '',
    contactNumber: '',
    email: '',
    businessDescription: '',
    productsServices: '',
    boothSize: 'standard'
  });

  const handleInputChange = (field: keyof BusinessFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Validation
    if (!formData.businessName.trim()) {
      toast.error('Please enter your business name');
      return;
    }
    if (!formData.ownerName.trim()) {
      toast.error('Please enter the owner name');
      return;
    }
    if (!formData.contactNumber.trim()) {
      toast.error('Please enter your contact number');
      return;
    }
    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    if (!formData.businessDescription.trim()) {
      toast.error('Please provide a business description');
      return;
    }
    if (!formData.productsServices.trim()) {
      toast.error('Please describe your products/services');
      return;
    }

    onConfirm(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-[#000000] text-xl mb-1">Join Event Application</h2>
            <p className="text-gray-600 text-sm">{eventName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
          >
            <X size={20} className="text-[#000000]" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-6">
          {/* Business Information Section */}
          <div>
            <h3 className="text-[#000000] mb-4 flex items-center gap-2">
              <Store size={20} className="text-[#902020]" />
              Business Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Business Name <span className="text-[#902020]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={(e) => handleInputChange('businessName', e.target.value)}
                  placeholder="Enter your business name"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Business Description <span className="text-[#902020]">*</span>
                </label>
                <textarea
                  value={formData.businessDescription}
                  onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                  placeholder="Describe your business and what makes it unique"
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Products/Services Offered <span className="text-[#902020]">*</span>
                </label>
                <textarea
                  value={formData.productsServices}
                  onChange={(e) => handleInputChange('productsServices', e.target.value)}
                  placeholder="List the main products or services you'll be selling"
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div>
            <h3 className="text-[#000000] mb-4 flex items-center gap-2">
              <User size={20} className="text-[#902020]" />
              Contact Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Owner/Representative Name <span className="text-[#902020]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.ownerName}
                  onChange={(e) => handleInputChange('ownerName', e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    Contact Number <span className="text-[#902020]">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                    placeholder="+63 XXX XXX XXXX"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    Email Address <span className="text-[#902020]">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Booth Preferences Section */}
          <div>
            <h3 className="text-[#000000] mb-4 flex items-center gap-2">
              <Package size={20} className="text-[#902020]" />
              Booth Preferences
            </h3>
            
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Preferred Booth Size
              </label>
              <select
                value={formData.boothSize}
                onChange={(e) => handleInputChange('boothSize', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:border-transparent transition-all"
              >
                <option value="standard">Standard (2m x 2m) - ₱500</option>
                <option value="large">Large (3m x 3m) - ₱800</option>
                <option value="premium">Premium (4m x 4m) - ₱1,200</option>
              </select>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-[#F0D858] bg-opacity-10 border border-[#F0D858] rounded-xl p-4">
            <p className="text-gray-700 text-sm">
              <strong>Note:</strong> Your application will be reviewed by our moderators. You will receive a notification once your application has been approved or if additional information is needed.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-gray-100 text-[#000000] rounded-xl hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-[#902020] to-[#902828] text-white rounded-xl hover:shadow-lg transition-all"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
