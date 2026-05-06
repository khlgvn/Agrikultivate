import { useState } from 'react';
import {
  X, Upload, Package, Tag, AlignLeft, ImagePlus,
  CheckCircle2, AlertCircle, Hash, ChevronDown, Minus, Plus, Edit3
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  stock?: number;
  available_stock?: number;
  description?: string;
}

interface EditProductModalProps {
  product: Product;
  onClose: () => void;
  onSaveProduct: (product: {
    id: string; name: string; category: string;
    price: number; stock: number; description?: string; image: string;
  }) => void;
}

const CATEGORIES = [
  'Vegetables', 'Fruits', 'Grains', 'Dairy & Eggs',
  'Herbs', 'Pantry', 'Meat & Poultry', 'Seafood', 'Other',
];

export function EditProductModal({ product, onClose, onSaveProduct }: EditProductModalProps) {
  const initialStock = product.available_stock ?? product.stock ?? 0;

  const [name, setName]               = useState(product.name);
  const [category, setCategory]       = useState(product.category);
  const [priceText, setPriceText]     = useState(product.price.toFixed(2));
  const [stockText, setStockText]     = useState(String(initialStock));
  const [description, setDescription] = useState(product.description || '');
  const [imagePreview, setImagePreview] = useState(product.image);
  const [imageData, setImageData]     = useState(product.image);
  const [errors, setErrors]           = useState<Record<string, string>>({});
  const [touched, setTouched]         = useState<Record<string, boolean>>({});

  const parsedPrice = parseFloat(priceText.replace(/[^0-9.]/g, ''));
  const parsedStock = parseInt(stockText.replace(/[^0-9]/g, ''), 10);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim())                                   e.name     = 'Product name is required';
    if (!category)                                      e.category = 'Please select a category';
    if (isNaN(parsedPrice) || parsedPrice <= 0)         e.price    = 'Enter a valid price (e.g. 45.00)';
    if (isNaN(parsedStock) || parsedStock < 0)          e.stock    = 'Enter a valid stock quantity';
    if (!imageData)                                     e.image    = 'Please upload a product image';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const touch = (field: string) => setTouched(t => ({ ...t, [field]: true }));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setImageData(result);
    };
    reader.readAsDataURL(file);
  };

  const handleStockStep = (delta: number) => {
    const cur = isNaN(parsedStock) ? 0 : parsedStock;
    setStockText(String(Math.max(0, cur + delta)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, category: true, price: true, stock: true, image: true });
    if (!validate()) return;
    onSaveProduct({
      id: product.id,
      name: name.trim(),
      category,
      price: parsedPrice,
      stock: parsedStock,
      description: description.trim() || undefined,
      image: imageData,
    });
    onClose();
  };

  const fieldBase = 'w-full px-4 py-3 rounded-2xl border-2 text-sm font-medium text-[#2C3E2E] placeholder-[#C4D5C4] outline-none transition-all focus:shadow-sm';
  const fieldOk   = `${fieldBase} border-[#E8EDE8] bg-[#FAFCFA] focus:border-[#4A7C59] focus:bg-white`;
  const fieldErr  = `${fieldBase} border-red-200 bg-red-50 focus:border-red-400`;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[28px] w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-[#F0F7F0]">

        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#F0F7F0] shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#2C3E2E] rounded-2xl flex items-center justify-center shadow-lg">
              <Edit3 size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-[#2C3E2E] font-black text-lg tracking-tight">Edit Product</h2>
              <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest">Update listing details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-[#F8FBF8] hover:bg-[#F0F7F0] rounded-2xl flex items-center justify-center transition-colors group"
          >
            <X size={18} className="text-[#9BAD9B] group-hover:text-[#2C3E2E] transition-colors" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 custom-scrollbar">
          <form onSubmit={handleSubmit} className="p-8 space-y-6">

            {/* Image Upload */}
            <div>
              <FieldLabel icon={<ImagePlus size={13} />} label="Product Image" required />
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="edit-product-image" />
              <div className="flex gap-5 items-start">
                <div className="w-40 h-40 rounded-2xl border-2 border-[#E8EDE8] overflow-hidden bg-[#F8FBF8] shrink-0">
                  {imagePreview
                    ? <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex flex-col items-center justify-center gap-2"><Upload size={24} className="text-[#9BAD9B]" /><p className="text-[#9BAD9B] text-xs font-bold">No image</p></div>
                  }
                </div>
                <div className="flex-1 flex flex-col gap-3 pt-1">
                  <label
                    htmlFor="edit-product-image"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#4A7C59] text-white text-sm font-black rounded-2xl hover:bg-[#7FB069] transition-all cursor-pointer shadow-lg shadow-[#4A7C59]/20 w-fit"
                  >
                    <Upload size={16} /> Change Photo
                  </label>
                  <div className="p-4 bg-[#F8FBF8] rounded-2xl border border-[#F0F7F0]">
                    <p className="text-[#9BAD9B] text-xs font-bold leading-relaxed">
                      JPG or PNG · Max 5 MB<br />Recommended: 800×800px
                    </p>
                  </div>
                  {imagePreview && (
                    <div className="flex items-center gap-1.5 text-[#4A7C59] text-[10px] font-black uppercase tracking-wider">
                      <CheckCircle2 size={12} /> Current photo loaded
                    </div>
                  )}
                </div>
              </div>
              <ErrorMsg msg={errors.image} />
            </div>

            {/* Product Name */}
            <div>
              <FieldLabel icon={<Tag size={13} />} label="Product Name" required />
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                onBlur={() => touch('name')}
                placeholder="e.g., Organic Tomatoes (1 kg)"
                className={touched.name && errors.name ? fieldErr : fieldOk}
              />
              <ErrorMsg msg={touched.name ? errors.name : ''} />
            </div>

            {/* Category */}
            <div>
              <FieldLabel icon={<ChevronDown size={13} />} label="Category" required />
              <div className="relative">
                <select
                  value={category}
                  onChange={e => { setCategory(e.target.value); touch('category'); }}
                  className={`${touched.category && errors.category ? fieldErr : fieldOk} appearance-none pr-10`}
                >
                  <option value="">Select a category…</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
              </div>
              <ErrorMsg msg={touched.category ? errors.category : ''} />
            </div>

            {/* Price & Stock */}
            <div className="grid grid-cols-2 gap-5">
              {/* Price — text first, formatted on blur */}
              <div>
                <FieldLabel icon={<span className="text-[10px] font-black text-[#4A7C59]">₱</span>} label="Price per Unit/Pc" required />
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] text-sm font-black pointer-events-none">₱</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={priceText}
                    onChange={e => setPriceText(e.target.value)}
                    onBlur={() => {
                      touch('price');
                      const n = parseFloat(priceText.replace(/[^0-9.]/g, ''));
                      if (!isNaN(n) && n > 0) setPriceText(n.toFixed(2));
                    }}
                    placeholder="0.00"
                    className={`${touched.price && errors.price ? fieldErr : fieldOk} pl-9`}
                  />
                </div>
                <ErrorMsg msg={touched.price ? errors.price : ''} />
              </div>

              {/* Stock — text first with ± stepper */}
              <div>
                <FieldLabel icon={<Hash size={13} />} label="Stock Quantity" required />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStockStep(-1)}
                    className="w-11 h-11 rounded-2xl border-2 border-[#E8EDE8] bg-[#FAFCFA] flex items-center justify-center hover:border-[#4A7C59] hover:bg-[#F0F7F0] hover:text-[#4A7C59] transition-all text-[#9BAD9B] shrink-0"
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={stockText}
                    onChange={e => setStockText(e.target.value.replace(/[^0-9]/g, ''))}
                    onBlur={() => {
                      touch('stock');
                      const n = parseInt(stockText, 10);
                      setStockText(isNaN(n) ? '0' : String(Math.max(0, n)));
                    }}
                    placeholder="e.g. 50"
                    className={`${touched.stock && errors.stock ? fieldErr : fieldOk} text-center flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => handleStockStep(1)}
                    className="w-11 h-11 rounded-2xl border-2 border-[#E8EDE8] bg-[#FAFCFA] flex items-center justify-center hover:border-[#4A7C59] hover:bg-[#F0F7F0] hover:text-[#4A7C59] transition-all text-[#9BAD9B] shrink-0"
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <p className="text-[#9BAD9B] text-[10px] font-bold mt-1.5">Type directly or use ± buttons</p>
                <ErrorMsg msg={touched.stock ? errors.stock : ''} />
              </div>
            </div>

            {/* Description */}
            <div>
              <FieldLabel icon={<AlignLeft size={13} />} label="Product Description" />
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe your product — freshness, harvest date, quality grade, usage tips…"
                rows={3}
                className={`${fieldOk} resize-none`}
              />
              <span className="text-[#9BAD9B] text-[10px] font-bold">{description.length}/500</span>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t border-[#F0F7F0]">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 border-2 border-[#E8EDE8] text-[#6B7C6E] rounded-2xl hover:bg-[#F8FBF8] hover:border-[#D4E8D4] transition-all text-sm font-black"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-2 py-4 px-8 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#7FB069] transition-all text-sm font-black shadow-lg shadow-[#4A7C59]/25 flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={18} />
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function FieldLabel({ icon, label, required }: { icon: React.ReactNode; label: string; required?: boolean }) {
  return (
    <label className="flex items-center gap-1.5 text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.15em] mb-2.5">
      <span className="text-[#4A7C59]">{icon}</span>
      {label}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

function ErrorMsg({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p className="flex items-center gap-1.5 text-red-500 text-[10px] font-bold mt-1.5">
      <AlertCircle size={12} /> {msg}
    </p>
  );
}
