import { useState } from 'react';
import { X, Upload, Plus, Minus } from 'lucide-react';

interface AddProductModalProps {
  onClose: () => void;
  onAddProduct: (product: {
    name: string;
    category: string;
    price: number;
    stock: number;
    location: string;
    description: string;
    image: string;
  }) => void;
}

export function AddProductModal({ onClose, onAddProduct }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    location: '',
    description: '',
    image: ''
  });
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = [
    'Vegetables',
    'Fruits',
    'Grains',
    'Dairy & Eggs',
    'Herbs',
    'Pantry',
    'Meat & Poultry',
    'Seafood',
    'Other'
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, you would upload this to a server
      // For now, we'll use a placeholder
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Please enter a valid price';
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      newErrors.stock = 'Please enter a valid stock quantity';
    }
    if (!formData.location) {
      newErrors.location = 'Please select a pickup location';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Product description is required';
    }
    if (!formData.image) {
      newErrors.image = 'Please upload a product image';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onAddProduct({
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        location: formData.location,
        description: formData.description,
        image: formData.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'
      });
      onClose();
    }
  };

  const incrementStock = () => {
    const currentStock = parseInt(formData.stock) || 0;
    setFormData({ ...formData, stock: (currentStock + 1).toString() });
  };

  const decrementStock = () => {
    const currentStock = parseInt(formData.stock) || 0;
    if (currentStock > 0) {
      setFormData({ ...formData, stock: (currentStock - 1).toString() });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-[#2C3E2E] text-2xl mb-1">Add New Product</h2>
            <p className="text-[#6B7C6E] text-sm">List your farm products for sale</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-[#F5F1E8] flex items-center justify-center transition-colors"
          >
            <X size={24} className="text-[#6B7C6E]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Product Image Upload */}
          <div>
            <label className="block text-[#2C3E2E] font-medium mb-2">
              Product Image <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-6">
              <div className="w-48 h-48 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center overflow-hidden bg-[#F5F1E8]">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Upload className="mx-auto mb-2 text-[#6B7C6E]" size={32} />
                    <p className="text-[#6B7C6E] text-sm">Upload Image</p>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="product-image"
                />
                <label
                  htmlFor="product-image"
                  className="inline-block px-6 py-3 bg-[#4A7C59] text-white rounded-lg hover:bg-[#7FB069] transition-colors cursor-pointer"
                >
                  Choose Image
                </label>
                <p className="text-[#6B7C6E] text-sm mt-3">
                  Upload a clear photo of your product
                </p>
                <p className="text-[#6B7C6E] text-xs mt-1">
                  JPG, PNG or GIF. Max size 5MB. Recommended: 800x800px
                </p>
                {errors.image && (
                  <p className="text-red-500 text-sm mt-2">{errors.image}</p>
                )}
              </div>
            </div>
          </div>

          {/* Product Name */}
          <div>
            <label className="block text-[#2C3E2E] font-medium mb-2">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Organic Tomatoes (1kg)"
              className={`w-full px-4 py-3 border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent`}
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          {/* Category and Location Row */}
          <div className="grid grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <label className="block text-[#2C3E2E] font-medium mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={`w-full px-4 py-3 border ${errors.category ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent`}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category}</p>
              )}
            </div>

            {/* Pickup Location */}
            <div>
              <label className="block text-[#2C3E2E] font-medium mb-2">
                Pickup Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Main Building, MSU-IIT"
                className={`w-full px-4 py-3 border ${errors.location ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent`}
              />
              {errors.location && (
                <p className="text-red-500 text-sm mt-1">{errors.location}</p>
              )}
            </div>
          </div>

          {/* Price and Stock Row */}
          <div className="grid grid-cols-2 gap-6">
            {/* Price */}
            <div>
              <label className="block text-[#2C3E2E] font-medium mb-2">
                Price (₱) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0.00"
                className={`w-full px-4 py-3 border ${errors.price ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent`}
              />
              {errors.price && (
                <p className="text-red-500 text-sm mt-1">{errors.price}</p>
              )}
            </div>

            {/* Stock */}
            <div>
              <label className="block text-[#2C3E2E] font-medium mb-2">
                Stock Quantity <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={decrementStock}
                  className="w-12 h-12 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-[#F5F1E8] transition-colors"
                >
                  <Minus size={20} className="text-[#6B7C6E]" />
                </button>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="0"
                  className={`flex-1 px-4 py-3 border ${errors.stock ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent text-center`}
                />
                <button
                  type="button"
                  onClick={incrementStock}
                  className="w-12 h-12 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-[#F5F1E8] transition-colors"
                >
                  <Plus size={20} className="text-[#6B7C6E]" />
                </button>
              </div>
              {errors.stock && (
                <p className="text-red-500 text-sm mt-1">{errors.stock}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[#2C3E2E] font-medium mb-2">
              Product Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your product, its quality, freshness, and any special features..."
              rows={4}
              className={`w-full px-4 py-3 border ${errors.description ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7C59] focus:border-transparent resize-none`}
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-[#2C3E2E] rounded-lg hover:bg-[#F5F1E8] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-[#4A7C59] text-white rounded-lg hover:bg-[#7FB069] transition-colors font-medium"
            >
              Publish Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}