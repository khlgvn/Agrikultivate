import { useState } from 'react';
import { X, Upload, Plus, Check } from 'lucide-react';
import { toast } from 'sonner';

interface AddNewListingFlowProps {
  onClose: () => void;
  onSubmit: (listing: any) => void;
}

export function AddNewListingFlow({ onClose, onSubmit }: AddNewListingFlowProps) {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: '',
    category: 'Vegetables',
    description: '',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9kdWN0JTIwcGhvdG98ZW58MXx8fHwxNzYzMDYwMDAwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    images: [] as string[],
    isPromoted: false,
    paymentMethod: 'both' as 'gcash' | 'cod' | 'both'
  });

  const [imagePreview, setImagePreview] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length) processImageFiles(files);
  };

  const processImageFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File too large', { description: 'Please upload an image smaller than 10MB' });
        return false;
      }
      if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
        toast.error('Invalid file type', { description: 'Please upload a PNG or JPG image' });
        return false;
      }
      return true;
    });

    Promise.all(validFiles.map(file => new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    }))).then(results => {
      setImagePreview(results);
      setFormData({ ...formData, image: results[0] || formData.image, images: results.slice(0, 4) });
      toast.success('Images uploaded successfully!');
    });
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
      processImageFiles(Array.from(files).slice(0, 4));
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
      image: imagePreview[0] || formData.image,
      images: imagePreview.length ? imagePreview.slice(0, 4) : formData.images,
      status: stock === 0 ? 'Out of Stock' : stock < 5 ? 'Low Stock' : 'Active',
      paymentMethods: {
        gcash: formData.paymentMethod === 'gcash' || formData.paymentMethod === 'both',
        cod: formData.paymentMethod === 'cod' || formData.paymentMethod === 'both'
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
        <div className="bg-linear-to-r from-[#2ECC71] to-[#27ae60] px-8 py-6 text-white">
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
                className={`block border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${isDragging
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
                {imagePreview.length ? (
                  <div className="relative w-full">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      {imagePreview.slice(0, 4).map((src, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[#E8EDE8]">
                          <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                          <div className="absolute top-2 left-2 bg-[#2ECC71] text-white text-[10px] font-black rounded-full w-6 h-6 flex items-center justify-center">{idx + 1}</div>
                        </div>
                      ))}
                    </div>
                    <p className="text-gray-600 text-sm text-center">Click or drag to change images</p>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-[#2ECC71] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload size={32} className="text-[#2ECC71]" />
                    </div>
                    <p className="text-gray-900 mb-1">Click to upload or drag and drop</p>
                    <p className="text-gray-600 text-sm">PNG, JPG up to 10MB each · up to 4 photos</p>
                  </>
                )}
                <input
                  id="image-upload"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  multiple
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
                  type="text"
                  inputMode="decimal"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value.replace(/[^0-9.]/g, '') })}
                  onBlur={(e) => {
                    const n = parseFloat(e.target.value);
                    if (!isNaN(n) && n > 0) setFormData(f => ({ ...f, price: n.toFixed(2) }));
                  }}
                  placeholder="0.00"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4A7C59] focus:bg-white bg-[#FAFCFA] transition-all text-sm font-medium"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Stock Quantity *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value.replace(/[^0-9]/g, '') })}
                  onBlur={() => {
                    const n = parseInt(formData.stock, 10);
                    if (isNaN(n) || n < 0) setFormData(f => ({ ...f, stock: '0' }));
                  }}
                  placeholder="e.g. 50"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4A7C59] focus:bg-white bg-[#FAFCFA] transition-all text-sm font-medium"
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

            {/* Payment Methods */}
            <div>
              <label className="block text-gray-700 mb-2">Payment Methods</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.paymentMethod === 'gcash' || formData.paymentMethod === 'both'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.checked ? 'both' : 'cod' })}
                    className="mr-2"
                  />
                  <span>GCash</span>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.paymentMethod === 'cod' || formData.paymentMethod === 'both'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.checked ? 'both' : 'gcash' })}
                    className="mr-2"
                  />
                  <span>Cash on Delivery</span>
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