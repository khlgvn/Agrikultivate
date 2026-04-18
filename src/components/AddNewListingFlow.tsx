import { useState } from 'react';
import { X, Upload, Plus, Check, Eye, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';

interface AddNewListingFlowProps {
  onClose: () => void;
  onSubmit: (listing: any) => void;
}

export function AddNewListingFlow({ onClose, onSubmit }: AddNewListingFlowProps) {
  const [currentStep, setCurrentStep] = useState<'form' | 'preview'>('form');
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: '',
    category: 'Vegetables',
    description: '',
    location: 'Main Campus Building',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9kdWN0JTIwcGhvdG98ZW58MXx8fHwxNzYzMDYwMDAwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    isPromoted: false,
    paymentMethod: 'both' as 'gcash' | 'meetup' | 'both'
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const processImageFile = (file: File) => {
    // Check file size (10MB = 10 * 1024 * 1024 bytes)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large', {
        description: 'Please upload an image smaller than 10MB'
      });
      return;
    }

    // Check file type
    if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
      toast.error('Invalid file type', {
        description: 'Please upload a PNG or JPG image'
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
      setFormData({ ...formData, image: reader.result as string });
      toast.success('Image uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const stock = parseInt(formData.stock);
    const newListing = {
      name: formData.name,
      price: parseFloat(formData.price),
      stock: stock,
      category: formData.category,
      description: formData.description,
      location: formData.location,
      image: imagePreview || formData.image,
      status: stock === 0 ? 'Out of Stock' : stock < 5 ? 'Low Stock' : 'Active',
      paymentMethods: {
        gcash: formData.paymentMethod === 'gcash' || formData.paymentMethod === 'both',
        meetup: formData.paymentMethod === 'meetup' || formData.paymentMethod === 'both'
      },
      isPromoted: formData.isPromoted
    };
    
    onSubmit(newListing);
    toast.success('Listing created successfully!', {
      description: `${formData.name} is now live on the marketplace`
    });
  };

  const isFormValid = formData.name && formData.price && formData.stock;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2ECC71] to-[#27ae60] px-8 py-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <Plus size={24} />
              </div>
              <div>
                <h2 className="text-white">Add New Listing</h2>
                <p className="text-white text-opacity-90 text-sm">Create a new product listing</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-white rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <X size={18} className="text-[#000000]" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8">
          <div className="space-y-6">
            {/* Product Image */}
            <div>
              <label className="block text-gray-700 mb-2">Product Image</label>
              <label
                htmlFor="image-upload"
                className={`block border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${
                  isDragging 
                    ? 'border-[#2ECC71] bg-[#2ECC71] bg-opacity-5' 
                    : imagePreview 
                    ? 'border-[#2ECC71]' 
                    : 'border-gray-300 hover:border-[#2ECC71]'
                }`}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-xl mb-4"
                    />
                    <p className="text-gray-600 text-sm">Click or drag to change image</p>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-[#2ECC71] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload size={32} className="text-[#2ECC71]" />
                    </div>
                    <p className="text-gray-900 mb-1">Click to upload or drag and drop</p>
                    <p className="text-gray-600 text-sm">PNG, JPG up to 10MB</p>
                  </>
                )}
                <input
                  id="image-upload"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Product Name */}
            <div>
              <label className="block text-gray-700 mb-2">Product Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Campus Hoodie - Navy"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2ECC71]"
                required
              />
            </div>

            {/* Price and Stock */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-2">Price (₱) *</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2ECC71]"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Stock Quantity *</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="0"
                  min="0"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2ECC71]"
                  required
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-gray-700 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2ECC71]"
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Grains">Grains</option>
                <option value="Dairy & Eggs">Dairy & Eggs</option>
                <option value="Meat & Poultry">Meat & Poultry</option>
                <option value="Seafood">Seafood</option>
                <option value="Herbs">Herbs</option>
                <option value="Pantry">Pantry</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-gray-700 mb-2">Description</label>
              <textarea
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your product..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2ECC71]"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-gray-700 mb-2">Location</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2ECC71]"
              >
                <option value="Main Campus Building">Main Campus Building</option>
                <option value="Library">Library</option>
                <option value="Student Union">Student Union</option>
                <option value="Sports Complex">Sports Complex</option>
              </select>
            </div>

            {/* Payment Methods */}
            <div>
              <label className="block text-gray-700 mb-2">Payment Methods</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.paymentMethod === 'gcash' || formData.paymentMethod === 'both'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.checked ? 'both' : 'meetup' })}
                    className="mr-2"
                  />
                  <span>GCash</span>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.paymentMethod === 'meetup' || formData.paymentMethod === 'both'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.checked ? 'both' : 'gcash' })}
                    className="mr-2"
                  />
                  <span>Meetup</span>
                </div>
              </div>
            </div>

            {/* Promote Listing */}
            <div>
              <label className="block text-gray-700 mb-2">Promote Listing</label>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isPromoted}
                  onChange={(e) => setFormData({ ...formData, isPromoted: e.target.checked })}
                  className="mr-2"
                />
                <span>Promote this listing to attract more buyers</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              className="flex-1 px-6 py-3 bg-[#2ECC71] text-white rounded-xl hover:bg-[#27ae60] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Check size={20} />
              Create Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}