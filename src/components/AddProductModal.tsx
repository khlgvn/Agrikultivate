import { useState } from 'react';
import { X, Upload, Plus, Minus, Package, Tag, MapPin, DollarSign, AlignLeft, ImagePlus, CheckCircle2, AlertCircle } from 'lucide-react';

interface AddProductModalProps {
  onClose: () => void;
  onAddProduct: (product: { name: string; category: string; price: number; stock: number; location: string; description: string; image: string }) => void;
}

export function AddProductModal({ onClose, onAddProduct }: AddProductModalProps) {
  const [formData, setFormData] = useState({ name: '', category: '', price: '', stock: '', location: '', description: '', image: '' });
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = ['Vegetables', 'Fruits', 'Grains', 'Dairy & Eggs', 'Herbs', 'Pantry', 'Meat & Poultry', 'Seafood', 'Other'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setFormData(f => ({ ...f, image: reader.result as string }));
        setErrors(e => ({ ...e, image: '' }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim())                         e.name        = 'Product name is required';
    if (!formData.category)                            e.category    = 'Please select a category';
    if (!formData.price || parseFloat(formData.price) <= 0) e.price  = 'Enter a valid price';
    if (!formData.stock || parseInt(formData.stock) < 0)    e.stock  = 'Enter a valid stock quantity';
    if (!formData.location)                            e.location    = 'Please enter a pickup location';
    if (!formData.description.trim())                  e.description = 'Product description is required';
    if (!formData.image)                               e.image       = 'Please upload a product image';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onAddProduct({ name: formData.name, category: formData.category, price: parseFloat(formData.price), stock: parseInt(formData.stock), location: formData.location, description: formData.description, image: formData.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080' });
      onClose();
    }
  };

  const inputBase = 'w-full px-4 py-2.5 border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 bg-white text-[#2C3E2E] placeholder-[#6B7C6E]';
  const inputOk  = `${inputBase} border-gray-200 focus:ring-[#4A7C59]/20 focus:border-[#4A7C59]`;
  const inputErr = `${inputBase} border-red-300 bg-red-50/30 focus:ring-red-200 focus:border-red-400`;
  const labelCls = 'flex items-center gap-1.5 text-[#6B7C6E] text-xs font-semibold uppercase tracking-wider mb-2';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden">

        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between flex-shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-xl flex items-center justify-center">
              <Package size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-[#2C3E2E] font-semibold">Add New Product</h2>
              <p className="text-[#6B7C6E] text-xs">List your farm product for sale</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors">
            <X size={15} className="text-[#6B7C6E]" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="p-6 space-y-5">

            {/* Image Upload */}
            <div>
              <label className={labelCls}><ImagePlus size={13} className="text-[#4A7C59]" />Product Image <span className="text-red-400 font-bold">*</span></label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="product-image" />
              <label htmlFor="product-image"
                className={`flex flex-col items-center justify-center w-full h-44 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                  imagePreview ? 'border-[#4A7C59] bg-[#F5F1E8]' :
                  errors.image ? 'border-red-300 bg-red-50/30 hover:border-red-400' :
                  'border-gray-200 bg-[#F5F1E8]/50 hover:border-[#4A7C59] hover:bg-[#F5F1E8]'
                }`}>
                {imagePreview ? (
                  <div className="relative w-full h-full overflow-hidden rounded-xl">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="flex flex-col items-center gap-1 text-white"><Upload size={20} /><p className="text-xs font-medium">Change Image</p></div>
                    </div>
                    <div className="absolute top-3 right-3 bg-[#4A7C59] rounded-full p-1"><CheckCircle2 size={14} className="text-white" /></div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 py-4">
                    <div className="w-12 h-12 bg-[#4A7C59]/10 rounded-xl flex items-center justify-center">
                      <Upload size={20} className="text-[#4A7C59]" />
                    </div>
                    <div className="text-center">
                      <p className="text-[#2C3E2E] text-sm font-medium">Click to upload product image</p>
                      <p className="text-[#6B7C6E] text-xs mt-0.5">JPG, PNG or GIF &bull; Max 5MB &bull; 800×800px recommended</p>
                    </div>
                  </div>
                )}
              </label>
              {errors.image && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.image}</p>}
            </div>

            {/* Product Name */}
            <div>
              <label className={labelCls}><Tag size={13} className="text-[#4A7C59]" />Product Name <span className="text-red-400 font-bold">*</span></label>
              <input type="text" value={formData.name} onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Organic Tomatoes (1kg)" className={errors.name ? inputErr : inputOk} />
              {errors.name && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.name}</p>}
            </div>

            {/* Category & Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}><Package size={13} className="text-[#4A7C59]" />Category <span className="text-red-400 font-bold">*</span></label>
                <select value={formData.category} onChange={(e) => setFormData(f => ({ ...f, category: e.target.value }))} className={errors.category ? inputErr : inputOk}>
                  <option value="">Select category...</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.category}</p>}
              </div>
              <div>
                <label className={labelCls}><MapPin size={13} className="text-[#4A7C59]" />Pickup Location <span className="text-red-400 font-bold">*</span></label>
                <input type="text" value={formData.location} onChange={(e) => setFormData(f => ({ ...f, location: e.target.value }))}
                  placeholder="e.g., MSU-IIT Main Building" className={errors.location ? inputErr : inputOk} />
                {errors.location && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.location}</p>}
              </div>
            </div>

            {/* Price & Stock */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}><DollarSign size={13} className="text-[#4A7C59]" />Price (₱) <span className="text-red-400 font-bold">*</span></label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7C6E] text-sm">₱</span>
                  <input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData(f => ({ ...f, price: e.target.value }))}
                    placeholder="0.00" className={`${errors.price ? inputErr : inputOk} pl-8`} />
                </div>
                {errors.price && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.price}</p>}
              </div>
              <div>
                <label className={labelCls}><Package size={13} className="text-[#4A7C59]" />Stock Qty <span className="text-red-400 font-bold">*</span></label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setFormData(f => ({ ...f, stock: Math.max(0, (parseInt(f.stock) || 0) - 1).toString() }))}
                    className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-[#F5F1E8] hover:border-[#4A7C59] transition-all text-[#6B7C6E] flex-shrink-0">
                    <Minus size={14} />
                  </button>
                  <input type="number" value={formData.stock} onChange={(e) => setFormData(f => ({ ...f, stock: e.target.value }))}
                    placeholder="0" className={`${errors.stock ? inputErr : inputOk} text-center`} />
                  <button type="button" onClick={() => setFormData(f => ({ ...f, stock: ((parseInt(f.stock) || 0) + 1).toString() }))}
                    className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-[#F5F1E8] hover:border-[#4A7C59] transition-all text-[#6B7C6E] flex-shrink-0">
                    <Plus size={14} />
                  </button>
                </div>
                {errors.stock && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.stock}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelCls}><AlignLeft size={13} className="text-[#4A7C59]" />Description <span className="text-red-400 font-bold">*</span></label>
              <textarea value={formData.description} onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))}
                placeholder="Describe your product — its quality, freshness, and any special features..." rows={3}
                className={`${errors.description ? inputErr : inputOk} resize-none`} />
              {errors.description && <p className="text-red-500 text-xs mt-1.5 flex items-center"><AlertCircle size={14} className="mr-1" /> {errors.description}</p>}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <button type="button" onClick={onClose}
                className="flex-1 py-3 border border-gray-200 text-[#6B7C6E] rounded-xl hover:bg-[#F5F1E8] transition-colors text-sm font-medium">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white rounded-xl hover:opacity-90 transition-all text-sm font-semibold shadow-md shadow-[#4A7C59]/20">
                Publish Product
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}