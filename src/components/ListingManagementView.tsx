import { useState } from 'react';
import { X, Edit3, Check, TrendingUp, Package, Eye, Heart, Calendar, RotateCcw, Trash2 } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { PromoteListingFlow } from './PromoteListingFlow';

interface Listing {
  id: number;
  name: string;
  price: number;
  stock: number;
  sold: number;
  status: 'Active' | 'Sold' | 'Low Stock' | 'Out of Stock';
  image: string;
  description?: string;
  category?: string;
  promoted?: boolean;
  promotionEndsAt?: Date;
  views?: number;
  favorites?: number;
  dateAdded?: string;
}

interface ListingManagementViewProps {
  listing: Listing;
  onClose: () => void;
  onUpdate: (listing: Listing) => void;
}

export function ListingManagementView({ listing, onClose, onUpdate }: ListingManagementViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showPromoteFlow, setShowPromoteFlow] = useState(false);
  const [editedListing, setEditedListing] = useState(listing);

  const handleSave = () => {
    onUpdate(editedListing);
    setIsEditing(false);
  };

  const handleMarkAsSold = () => {
    onUpdate({
      ...editedListing,
      status: 'Sold',
      stock: 0
    });
  };

  const handleRelist = () => {
    onUpdate({
      ...editedListing,
      status: 'Active',
      stock: 1
    });
  };

  const handlePromotionComplete = (tier: string, duration: number) => {
    const promotionEnd = new Date();
    promotionEnd.setHours(promotionEnd.getHours() + duration);
    
    onUpdate({
      ...editedListing,
      promoted: true,
      promotionEndsAt: promotionEnd
    });
    setShowPromoteFlow(false);
  };

  if (showPromoteFlow) {
    return (
      <PromoteListingFlow
        listing={listing}
        onClose={() => setShowPromoteFlow(false)}
        onComplete={handlePromotionComplete}
      />
    );
  }

  const timeRemaining = listing.promotionEndsAt 
    ? Math.max(0, Math.floor((listing.promotionEndsAt.getTime() - Date.now()) / (1000 * 60 * 60)))
    : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#F39C12] to-[#e67e22] px-8 py-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <Package size={24} />
              </div>
              <div>
                <h2 className="text-white">Listing Management</h2>
                <p className="text-white text-opacity-90 text-sm">Edit and manage your listing</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center hover:bg-opacity-30 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-white bg-opacity-10 rounded-lg p-3">
              <p className="text-xs opacity-80 mb-1">Views</p>
              <p className="text-xl">{listing.views || 0}</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3">
              <p className="text-xs opacity-80 mb-1">Favorites</p>
              <p className="text-xl">{listing.favorites || 0}</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3">
              <p className="text-xs opacity-80 mb-1">Stock</p>
              <p className="text-xl">{listing.stock}</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3">
              <p className="text-xs opacity-80 mb-1">Sold</p>
              <p className="text-xl">{listing.sold}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-2 gap-8">
            {/* Left Column - Image */}
            <div>
              <div className="relative h-80 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] rounded-2xl overflow-hidden mb-4">
                <ImageWithFallback
                  src={listing.image}
                  alt={listing.name}
                  className="w-full h-full object-cover"
                />
                {listing.promoted && (
                  <div className="absolute top-4 left-4 bg-[#F39C12] text-white px-4 py-2 rounded-full text-sm flex items-center gap-2">
                    <TrendingUp size={16} />
                    Promoted • {timeRemaining}h left
                  </div>
                )}
                {listing.status === 'Sold' && (
                  <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                    <span className="bg-white text-gray-900 px-6 py-3 rounded-xl text-lg">SOLD OUT</span>
                  </div>
                )}
              </div>

              {/* Promotion Section */}
              <div className="bg-gradient-to-br from-[#F39C12] to-[#e67e22] rounded-2xl p-6 text-white">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp size={24} />
                  <h3 className="text-white">Boost Your Listing</h3>
                </div>
                <p className="text-sm opacity-90 mb-4">
                  Increase visibility and reach more buyers by promoting your listing
                </p>
                <button 
                  onClick={() => setShowPromoteFlow(true)}
                  className="w-full py-3 bg-white text-[#F39C12] rounded-xl hover:bg-opacity-90 transition-colors"
                  disabled={listing.status === 'Sold'}
                >
                  {listing.promoted ? 'Extend Promotion' : 'Promote Listing'}
                </button>
              </div>
            </div>

            {/* Right Column - Details */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-gray-900">Listing Details</h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-[#F39C12] bg-opacity-10 text-[#F39C12] rounded-lg hover:bg-opacity-20 transition-colors flex items-center gap-2"
                  >
                    <Edit3 size={16} />
                    Edit
                  </button>
                ) : (
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-[#2ECC71] text-white rounded-lg hover:bg-[#27ae60] transition-colors flex items-center gap-2"
                  >
                    <Check size={16} />
                    Save Changes
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {/* Product Name */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Product Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedListing.name}
                      onChange={(e) => setEditedListing({ ...editedListing, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                    />
                  ) : (
                    <p className="text-gray-900">{listing.name}</p>
                  )}
                </div>

                {/* Price */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Price</label>
                  {isEditing ? (
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₱</span>
                      <input
                        type="number"
                        value={editedListing.price}
                        onChange={(e) => setEditedListing({ ...editedListing, price: parseFloat(e.target.value) })}
                        className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                      />
                    </div>
                  ) : (
                    <p className="text-[#F39C12] text-2xl">₱{listing.price}</p>
                  )}
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Stock</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedListing.stock}
                      onChange={(e) => setEditedListing({ ...editedListing, stock: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                    />
                  ) : (
                    <p className="text-gray-900">{listing.stock} units available</p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Category</label>
                  {isEditing ? (
                    <select
                      value={editedListing.category}
                      onChange={(e) => setEditedListing({ ...editedListing, category: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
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
                  ) : (
                    <p className="text-gray-900">{listing.category}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Description</label>
                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={editedListing.description}
                      onChange={(e) => setEditedListing({ ...editedListing, description: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                    />
                  ) : (
                    <p className="text-gray-600">{listing.description}</p>
                  )}
                </div>

                {/* Status Badge */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Status</label>
                  <span className={`inline-block px-4 py-2 rounded-full text-sm ${
                    listing.status === 'Active' ? 'bg-green-100 text-green-700' :
                    listing.status === 'Low Stock' ? 'bg-orange-100 text-orange-700' :
                    listing.status === 'Sold' ? 'bg-gray-100 text-gray-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {listing.status}
                  </span>
                </div>

                {/* Date Added */}
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Date Added</label>
                  <p className="text-gray-600 flex items-center gap-2">
                    <Calendar size={16} />
                    {listing.dateAdded}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 space-y-3">
                {listing.status !== 'Sold' ? (
                  <button
                    onClick={handleMarkAsSold}
                    className="w-full py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
                  >
                    Mark as Sold
                  </button>
                ) : (
                  <button
                    onClick={handleRelist}
                    className="w-full py-3 bg-[#2ECC71] text-white rounded-xl hover:bg-[#27ae60] transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={18} />
                    Relist Item
                  </button>
                )}
                
                <button className="w-full py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                  <Trash2 size={18} />
                  Delete Listing
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}