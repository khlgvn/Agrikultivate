import { useState, useRef } from "react";
import {
  X, Upload, Tag, AlignLeft, ImagePlus, Package,
  CheckCircle2, AlertCircle, Hash, ChevronDown,
  Minus, Plus, Edit3, Trash2, Layers,
} from "lucide-react";
import { Product, ProductBundle } from "../context/ProductContext";
import {
  COMMON_UNITS, MORE_UNITS, getCompatibleUnits, areUnitsCompatible, getUnitDisplay, unitType,
} from "../lib/measurements";

interface EditProductModalProps {
  product: Product;
  onClose: () => void;
  onSaveProduct: (product: {
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    description?: string;
    image: string;
    base_unit?: string;
    images?: string[];
    bundles?: ProductBundle[];
  }) => void;
}

const CATEGORIES = [
  "Vegetables", "Fruits", "Grains", "Dairy & Eggs",
  "Herbs", "Pantry", "Meat & Poultry", "Seafood", "Other",
];

export function EditProductModal({ product, onClose, onSaveProduct }: EditProductModalProps) {
  const initialStock = product.available_stock ?? product.stock ?? 0;

  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category);
  const [priceText, setPriceText] = useState(product.price.toFixed(2));
  const [stockText, setStockText] = useState(String(initialStock));
  const [description, setDescription] = useState(product.description || "");
  const [imagePreview, setImagePreview] = useState<string[]>(
    product.images?.length ? product.images.slice(0, 4) : [product.image],
  );
  const [imageData, setImageData] = useState<string[]>(
    product.images?.length ? product.images.slice(0, 4) : [product.image],
  );
  const [bundles, setBundles] = useState<ProductBundle[]>(product.bundles || []);
  const [baseUnit, setBaseUnit] = useState<string>(product.base_unit || "kg");
  const [showMoreUnits, setShowMoreUnits] = useState(false);
  const [bundleErrors, setBundleErrors] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const parsedPrice = parseFloat(priceText.replace(/[^0-9.]/g, ""));
  const parsedStock = parseInt(stockText.replace(/[^0-9]/g, ""), 10);
  const compatibleBundleUnits = getCompatibleUnits(baseUnit);
  const currentUnitDef = unitType(baseUnit);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Product name is required";
    if (!category) e.category = "Please select a category";
    if (isNaN(parsedPrice) || parsedPrice <= 0) e.price = "Enter a valid price (e.g. 45.00)";
    if (isNaN(parsedStock) || parsedStock < 0) e.stock = "Enter a valid stock quantity";
    if (!imageData.length) e.image = "Please upload up to 4 product photos";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (!files.length) return;
    Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          }),
      ),
    ).then((results) => {
      setImagePreview(results);
      setImageData(results);
      if (e.target) e.target.value = "";
    });
  };

  const handleAddMoreImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    if (!newFiles.length) return;
    const remaining = 4 - imagePreview.length;
    const filesToProcess = newFiles.slice(0, remaining);
    Promise.all(
      filesToProcess.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          }),
      ),
    ).then((results) => {
      const combined = [...imagePreview, ...results].slice(0, 4);
      setImagePreview(combined);
      setImageData(combined);
      if (e.target) e.target.value = "";
    });
  };

  const addMoreRef = useRef<HTMLInputElement>(null);

  const handleStockStep = (delta: number) => {
    const cur = isNaN(parsedStock) ? 0 : parsedStock;
    setStockText(String(Math.max(0, cur + delta)));
  };

  const handleUnitSelect = (unit: string) => {
    setBaseUnit(unit);
    // Reset any bundle units that are now incompatible
    if (bundles.length > 0) {
      setBundles(bundles.map(b => ({
        ...b,
        unit: areUnitsCompatible(b.unit || unit, unit) ? (b.unit || unit) : unit,
      })));
      setBundleErrors({});
    }
  };

  const addBundle = () => {
    setBundles([...bundles, { label: "", quantity: 1, unit: baseUnit }]);
  };

  const removeBundle = (index: number) => {
    setBundles(bundles.filter((_, i) => i !== index));
    setBundleErrors(prev => { const n = { ...prev }; delete n[index]; return n; });
  };

  const updateBundle = (index: number, field: keyof ProductBundle, value: string | number) => {
    const newBundles = [...bundles];
    newBundles[index] = { ...newBundles[index], [field]: value };
    setBundles(newBundles);
    if (field === "unit") {
      const isCompat = areUnitsCompatible(value as string, baseUnit);
      setBundleErrors(prev => ({
        ...prev,
        [index]: isCompat ? "" : `Unit "${value}" is not compatible with ${baseUnit} products`,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, category: true, price: true, stock: true, image: true });
    if (!validate()) return;

    // Validate all bundle units are compatible
    const newBundleErrors: Record<number, string> = {};
    bundles.forEach((b, idx) => {
      if (b.unit && !areUnitsCompatible(b.unit, baseUnit)) {
        newBundleErrors[idx] = `Unit "${b.unit}" is not compatible with ${baseUnit} products`;
      }
    });
    if (Object.keys(newBundleErrors).length > 0) {
      setBundleErrors(newBundleErrors);
      return;
    }

    onSaveProduct({
      id: product.id,
      name: name.trim(),
      category,
      price: parsedPrice,
      stock: parsedStock,
      base_unit: baseUnit,
      description: description.trim() || undefined,
      image: imageData[0],
      images: imageData.slice(0, 4),
      bundles: bundles.filter((b) => b.label.trim() !== "" && b.quantity > 0),
    });
    onClose();
  };

  const fieldBase =
    "w-full px-4 py-3 rounded-2xl border-2 text-sm font-medium text-[#2C3E2E] placeholder-[#C4D5C4] outline-none transition-all focus:shadow-sm";
  const fieldOk = `${fieldBase} border-[#E8EDE8] bg-[#FAFCFA] focus:border-[#4A7C59] focus:bg-white`;
  const fieldErr = `${fieldBase} border-red-200 bg-red-50 focus:border-red-400`;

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
              <input
                type="file" accept="image/*" multiple
                onChange={handleImageUpload} className="hidden" id="edit-product-image"
              />
              <input
                ref={addMoreRef} type="file" accept="image/*" multiple
                onChange={handleAddMoreImages} className="hidden" id="edit-product-image-more"
              />
              <div className={`w-full min-h-52 border-2 border-dashed rounded-[32px] transition-all overflow-hidden ${
                imagePreview.length ? "border-[#4A7C59] bg-[#F0F7F0]/50"
                  : errors.image ? "border-red-200 bg-red-50 hover:border-red-300"
                  : "border-[#D4E8D4] bg-[#F8FBF8] hover:border-[#4A7C59] hover:bg-[#F0F7F0]"
              }`}>
                {imagePreview.length ? (
                  <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {imagePreview.map((src, idx) => (
                        <div key={idx} className="relative group aspect-square overflow-hidden rounded-2xl border-2 border-white shadow-md bg-white">
                          <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                          <div className="absolute top-2 left-2 bg-[#2C3E2E] text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-lg">
                            {idx === 0 ? "MAIN" : idx + 1}
                          </div>
                          <button type="button" onClick={(e) => {
                            e.preventDefault();
                            const newPreview = imagePreview.filter((_, i) => i !== idx);
                            setImagePreview(newPreview);
                            setImageData(newPreview);
                          }} className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-lg">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                      {imagePreview.length < 4 && (
                        <button
                          type="button"
                          onClick={() => addMoreRef.current?.click()}
                          className="aspect-square rounded-2xl border-2 border-dashed border-[#D4E8D4] flex flex-col items-center justify-center gap-2 hover:border-[#4A7C59] hover:bg-white transition-all cursor-pointer group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#F0F7F0] flex items-center justify-center text-[#4A7C59] group-hover:scale-110 transition-transform">
                            <Plus size={20} />
                          </div>
                          <span className="text-[10px] font-black text-[#9BAD9B] uppercase tracking-widest">Add Photo</span>
                        </button>
                      )}
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-[#D4E8D4] pt-4">
                      <p className="text-[#6B7C6E] text-xs font-bold">{imagePreview.length} of 4 photos selected</p>
                      <label htmlFor="edit-product-image" className="text-[#4A7C59] text-xs font-black uppercase tracking-widest cursor-pointer hover:underline">Replace All</label>
                    </div>
                  </div>
                ) : (
                  <label htmlFor="edit-product-image" className="flex flex-col items-center justify-center gap-4 py-12 cursor-pointer w-full h-full group">
                    <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center text-[#4A7C59] shadow-sm group-hover:scale-110 transition-transform">
                      <Upload size={28} />
                    </div>
                    <div className="text-center">
                      <p className="text-[#2C3E2E] text-base font-black">Click to upload product photos</p>
                      <p className="text-[#9BAD9B] text-xs font-bold mt-1">Up to 4 high-quality photos (JPG, PNG)</p>
                    </div>
                  </label>
                )}
              </div>
              <ErrorMsg msg={errors.image} />
            </div>

            {/* Product Name */}
            <div>
              <FieldLabel icon={<Tag size={13} />} label="Product Name" required />
              <input
                type="text" value={name}
                onChange={(e) => setName(e.target.value)} onBlur={() => touch("name")}
                placeholder="e.g., Organic Tomatoes"
                className={touched.name && errors.name ? fieldErr : fieldOk}
              />
              <ErrorMsg msg={touched.name ? errors.name : ""} />
            </div>

            {/* Category */}
            <div>
              <FieldLabel icon={<ChevronDown size={13} />} label="Category" required />
              <div className="relative">
                <select value={category} onChange={(e) => { setCategory(e.target.value); touch("category"); }}
                  className={`${touched.category && errors.category ? fieldErr : fieldOk} appearance-none pr-10`}>
                  <option value="">Select a category…</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
              </div>
              <ErrorMsg msg={touched.category ? errors.category : ""} />
            </div>

            {/* Unit Picker — pill-based, same as AddProductModal */}
            <div className="p-5 bg-[#F8FAF8] rounded-2xl border-2 border-[#F0F7F0] space-y-4">
              <FieldLabel icon={<Package size={13} />} label="Selling Unit" required />
              <div className="flex flex-wrap gap-2">
                {COMMON_UNITS.map((u) => (
                  <button key={u} type="button" onClick={() => handleUnitSelect(u)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-black transition-all ${
                      baseUnit === u
                        ? "border-[#4A7C59] bg-[#4A7C59] text-white shadow-md shadow-[#4A7C59]/20"
                        : "border-[#E8EDE8] bg-white text-[#6B7C6E] hover:border-[#4A7C59]/40 hover:text-[#4A7C59]"
                    }`}>
                    {u}
                  </button>
                ))}
                <button type="button" onClick={() => setShowMoreUnits(v => !v)}
                  className="px-4 py-2 rounded-xl border-2 border-dashed border-[#D4E8D4] bg-white text-[#9BAD9B] text-sm font-black transition-all hover:border-[#4A7C59]/40 flex items-center gap-1.5">
                  <ChevronDown size={13} className={`transition-transform ${showMoreUnits ? "rotate-180" : ""}`} />
                  More
                </button>
              </div>
              {showMoreUnits && (
                <div className="flex flex-wrap gap-2 animate-in slide-in-from-top-2 duration-200">
                  {MORE_UNITS.map((u) => (
                    <button key={u} type="button" onClick={() => handleUnitSelect(u)}
                      className={`px-4 py-2 rounded-xl border-2 text-sm font-black transition-all ${
                        baseUnit === u
                          ? "border-[#4A7C59] bg-[#4A7C59] text-white shadow-md shadow-[#4A7C59]/20"
                          : "border-[#E8EDE8] bg-white text-[#6B7C6E] hover:border-[#4A7C59]/40 hover:text-[#4A7C59]"
                      }`}>
                      {u}
                    </button>
                  ))}
                </div>
              )}
              <p className="text-[#9BAD9B] text-[10px] font-bold">
                Type: <span className="text-[#4A7C59] font-black uppercase">{currentUnitDef ?? "—"}</span>
              </p>
            </div>

            {/* Stock + Price */}
            <div className="grid grid-cols-2 gap-5">
              {/* Stock */}
              <div>
                <FieldLabel icon={<Hash size={13} />} label="Stock Quantity" required />
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleStockStep(-1)}
                    className="w-11 h-11 rounded-2xl border-2 border-[#E8EDE8] bg-[#FAFCFA] flex items-center justify-center hover:border-[#4A7C59] hover:bg-[#F0F7F0] hover:text-[#4A7C59] transition-all text-[#9BAD9B] shrink-0">
                    <Minus size={15} />
                  </button>
                  <input
                    type="text" inputMode="numeric" value={stockText}
                    onChange={(e) => setStockText(e.target.value.replace(/[^0-9]/g, ""))}
                    onBlur={() => {
                      touch("stock");
                      const n = parseInt(stockText, 10);
                      setStockText(isNaN(n) ? "0" : String(Math.max(0, n)));
                    }}
                    placeholder="0"
                    className={`${touched.stock && errors.stock ? fieldErr : fieldOk} text-center flex-1`}
                  />
                  <button type="button" onClick={() => handleStockStep(1)}
                    className="w-11 h-11 rounded-2xl border-2 border-[#E8EDE8] bg-[#FAFCFA] flex items-center justify-center hover:border-[#4A7C59] hover:bg-[#F0F7F0] hover:text-[#4A7C59] transition-all text-[#9BAD9B] shrink-0">
                    <Plus size={15} />
                  </button>
                </div>
                <p className="text-[#9BAD9B] text-[10px] font-bold mt-1.5">
                  {!isNaN(parsedStock) ? `${parsedStock} ${baseUnit}` : `0 ${baseUnit}`}
                </p>
                <ErrorMsg msg={touched.stock ? errors.stock : ""} />
              </div>

              {/* Price */}
              <div>
                <FieldLabel icon={<Tag size={13} />} label="Price per Unit" required />
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] font-black text-sm select-none">₱</span>
                  <input
                    type="text" inputMode="decimal" value={priceText}
                    onChange={(e) => setPriceText(e.target.value.replace(/[^0-9.]/g, ""))}
                    onBlur={() => {
                      touch("price");
                      const n = parseFloat(priceText.replace(/[^0-9.]/g, ""));
                      if (!isNaN(n) && n > 0) setPriceText(n.toFixed(2));
                    }}
                    placeholder="0.00"
                    className={`${touched.price && errors.price ? fieldErr : fieldOk} pl-8 pr-16`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] font-bold text-xs select-none">/ {baseUnit}</span>
                </div>
                <ErrorMsg msg={touched.price ? errors.price : ""} />
              </div>
            </div>

            {/* Summary line */}
            {!isNaN(parsedStock) && !isNaN(parsedPrice) && parsedStock > 0 && parsedPrice > 0 && (
              <div className="px-4 py-3 bg-[#F0F7F0] rounded-2xl border border-[#D4E8D4] text-[#4A7C59] text-sm font-bold">
                Stored as: <span className="font-black">{parsedStock} {baseUnit}</span> · ₱<span className="font-black">{parsedPrice.toLocaleString()}</span> per {baseUnit}
              </div>
            )}

            {/* Description */}
            <div>
              <FieldLabel icon={<AlignLeft size={13} />} label="Product Description" />
              <textarea
                value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your product — freshness, harvest date, quality grade, usage tips…"
                rows={3}
                className={`${fieldOk} resize-none`}
              />
              <span className="text-[#9BAD9B] text-[10px] font-bold">{description.length}/500</span>
            </div>

            {/* Bundles Section */}
            <div className="space-y-4 p-6 bg-[#F8FAF8] rounded-3xl border-2 border-[#F0F7F0]">
              <div className="flex items-center justify-between">
                <div>
                  <FieldLabel icon={<Layers size={13} />} label="Product Bundles" />
                  <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-wider -mt-1">
                    Define pre-set quantities for buyers
                  </p>
                </div>
                <button type="button" onClick={addBundle}
                  className="px-4 py-2 bg-white border-2 border-[#E8EDE8] text-[#4A7C59] text-[10px] font-black uppercase rounded-xl hover:border-[#4A7C59] hover:bg-[#F0F7F0] transition-all flex items-center gap-2">
                  <Plus size={14} /> Add Bundle
                </button>
              </div>

              {bundles.length === 0 ? (
                <div className="py-8 text-center bg-white/50 rounded-2xl border-2 border-dashed border-[#E8EDE8]">
                  <p className="text-[#9BAD9B] text-xs font-medium italic">
                    No bundles added yet. Buyers will use standard quantity input.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bundles.map((bundle, idx) => (
                    <div key={idx} className="space-y-1 animate-in slide-in-from-top-2 duration-300">
                      <div className="flex gap-3 items-start">
                        <div className="flex-1">
                          <input type="text" value={bundle.label}
                            onChange={(e) => updateBundle(idx, "label", e.target.value)}
                            placeholder="Label (e.g. Small Sack)"
                            className="w-full px-4 py-2.5 rounded-xl border-2 border-[#E8EDE8] bg-white text-sm font-medium text-[#2C3E2E] outline-none focus:border-[#4A7C59]"
                          />
                        </div>
                        <div className="w-20">
                          <input type="number" value={bundle.quantity}
                            onChange={(e) => updateBundle(idx, "quantity", parseInt(e.target.value) || 0)}
                            placeholder="Qty" min={1}
                            className="w-full px-4 py-2.5 rounded-xl border-2 border-[#E8EDE8] bg-white text-sm font-medium text-[#2C3E2E] outline-none focus:border-[#4A7C59] text-center"
                          />
                        </div>
                        <div className="w-28">
                          <select
                            value={bundle.unit || baseUnit}
                            onChange={(e) => updateBundle(idx, "unit", e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border-2 bg-white text-sm font-medium text-[#2C3E2E] outline-none focus:border-[#4A7C59] ${
                              bundleErrors[idx] ? "border-red-300" : "border-[#E8EDE8]"
                            }`}
                          >
                            {compatibleBundleUnits.map((u) => (
                              <option key={u} value={u}>{getUnitDisplay(u)}</option>
                            ))}
                          </select>
                        </div>
                        <button type="button" onClick={() => removeBundle(idx)}
                          className="p-2.5 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                          <Trash2 size={18} />
                        </button>
                      </div>
                      {bundleErrors[idx] && (
                        <p className="flex items-center gap-1.5 text-red-500 text-[10px] font-bold pl-1">
                          <AlertCircle size={11} /> {bundleErrors[idx]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t border-[#F0F7F0]">
              <button type="button" onClick={onClose}
                className="flex-1 py-4 border-2 border-[#E8EDE8] text-[#6B7C6E] rounded-2xl hover:bg-[#F8FBF8] hover:border-[#D4E8D4] transition-all text-sm font-black">
                Cancel
              </button>
              <button type="submit"
                className="flex-2 py-4 px-8 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#7FB069] transition-all text-sm font-black shadow-lg shadow-[#4A7C59]/25 flex items-center justify-center gap-2">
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
