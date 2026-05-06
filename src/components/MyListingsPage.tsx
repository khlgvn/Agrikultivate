import { useState } from 'react';
import { Package, Plus, Search, TrendingUp, Eye, Heart, X, Info } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ListingManagementView } from './ListingManagementView';
import { AddNewListingFlow } from './AddNewListingFlow';

interface Listing {
  id: string;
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

interface MyListingsPageProps {
  onClose: () => void;
  onAddProductToMarketplace?: (product: any) => void;
}

export function MyListingsPage({ onClose, onAddProductToMarketplace }: MyListingsPageProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'sold'>('all');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showAddListing, setShowAddListing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSellerTip, setShowSellerTip] = useState(true);

  const [listings, setListings] = useState<Listing[]>([
    {
      id: '1',
      name: 'Campus Hoodie - Navy',
      price: 550,
      stock: 15,
      sold: 24,
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1760126130338-4e6c9043ee2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob29kaWUlMjBjbG90aGluZyUyMGZhc2hpb258ZW58MXx8fHwxNzYyOTM5ODY4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Premium quality campus hoodie in navy blue. Perfect for cool weather.',
      category: 'Clothing',
      promoted: true,
      promotionEndsAt: new Date(Date.now() + 86400000 * 2),
      views: 342,
      favorites: 28,
      dateAdded: 'Nov 1, 2025'
    },
    {
      id: '2',
      name: 'Study Planner',
      price: 200,
      stock: 8,
      sold: 12,
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1607702545809-41caf57f82c8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGFubmVyJTIwbm90ZWJvb2slMjBzdHVkeXxlbnwxfHx8fDE3NjMwNDAwNDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Well-organized study planner for students.',
      category: 'Books',
      views: 156,
      favorites: 15,
      dateAdded: 'Oct 28, 2025'
    },
    {
      id: '3',
      name: 'Vintage Tote Bag',
      price: 450,
      stock: 3,
      sold: 18,
      status: 'Low Stock',
      image: 'https://images.unsplash.com/photo-1727691038583-bd59f477bb4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwdG90ZSUyMGJhZ3xlbnwxfHx8fDE3NjMwNDAwMzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Stylish vintage tote bag for everyday use.',
      category: 'Accessories',
      views: 289,
      favorites: 34,
      dateAdded: 'Oct 25, 2025'
    },
    {
      id: '4',
      name: 'Custom Sticker Pack',
      price: 80,
      stock: 0,
      sold: 45,
      status: 'Sold',
      image: 'https://images.unsplash.com/photo-1738606409840-3dcf8a7337c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xvcmZ1bCUyMHN0aWNrZXJzJTIwY3JhZnR8ZW58MXx8fHwxNzYzMDQwMDM4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Colorful custom sticker pack.',
      category: 'Accessories',
      views: 512,
      favorites: 67,
      dateAdded: 'Oct 20, 2025'
    },
    {
      id: '5',
      name: 'Denim Jacket - Vintage',
      price: 380,
      stock: 0,
      sold: 8,
      status: 'Sold',
      image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZW5pbSUyMGphY2tldHxlbnwxfHx8fDE3NjMwNDAwNDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Pre-loved vintage denim jacket in excellent condition.',
      category: 'Clothing',
      views: 234,
      favorites: 45,
      dateAdded: 'Oct 18, 2025'
    },
    {
      id: '6',
      name: 'Handmade Earrings',
      price: 150,
      stock: 12,
      sold: 23,
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1573227895118-8f8fa1172a09?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kbWFkZSUyMGVhcnJpbmdzJTIwamV3ZWxyeXxlbnwxfHx8fDE3NjMwMzcxNjJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Beautiful handmade earrings, each piece is unique.',
      category: 'Accessories',
      views: 198,
      favorites: 21,
      dateAdded: 'Nov 5, 2025'
    }
  ]);

  const handleUpdateListing = (updatedListing: Listing) => {
    setListings(listings.map(l => l.id === updatedListing.id ? updatedListing : l));
    setSelectedListing(null);
  };

  const handleAddListing = (newListing: Omit<Listing, 'id' | 'sold' | 'views' | 'favorites' | 'dateAdded'>) => {
    const listing: Listing = {
      ...newListing,
      id: String(Math.max(...listings.map(l => Number(l.id))) + 1),
      sold: 0,
      views: 0,
      favorites: 0,
      dateAdded: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setListings([listing, ...listings]);
    setShowAddListing(false);
    if (onAddProductToMarketplace) {
      onAddProductToMarketplace(listing);
    }
  };

  const filteredListings = listings.filter(listing => {
    const matchesFilter = 
      activeFilter === 'all' ? true :
      activeFilter === 'active' ? listing.status !== 'Sold' :
      listing.status === 'Sold';
    
    const matchesSearch = listing.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: listings.length,
    active: listings.filter(l => l.status !== 'Sold').length,
    sold: listings.filter(l => l.status === 'Sold').length,
    promoted: listings.filter(l => l.promoted).length
  };

  if (showAddListing) {
    return <AddNewListingFlow onClose={() => setShowAddListing(false)} onSubmit={handleAddListing} />;
  }

  if (selectedListing) {
    return (
      <ListingManagementView 
        listing={selectedListing} 
        onClose={() => setSelectedListing(null)}
        onUpdate={handleUpdateListing}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#F9FAFB] rounded-3xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#4A7C59] bg-opacity-10 rounded-xl flex items-center justify-center">
                <Package size={24} className="text-[#4A7C59]" />
              </div>
              <div>
                <h1 className="text-gray-900">My Listings</h1>
                <p className="text-gray-600 text-sm">Manage your products and inventory</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowAddListing(true)}
                className="px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors flex items-center gap-2"
              >
                <Plus size={20} />
                Add New Listing
              </button>
              <button 
                onClick={onClose}
                className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-[#2ECC71] to-[#27ae60] rounded-xl p-4 text-white">
              <p className="text-sm opacity-90 mb-1">Total Listings</p>
              <p className="text-2xl">{stats.total}</p>
            </div>
            <div className="bg-gradient-to-br from-[#3498db] to-[#2980b9] rounded-xl p-4 text-white">
              <p className="text-sm opacity-90 mb-1">Active</p>
              <p className="text-2xl">{stats.active}</p>
            </div>
            <div className="bg-gradient-to-br from-[#9b59b6] to-[#8e44ad] rounded-xl p-4 text-white">
              <p className="text-sm opacity-90 mb-1">Sold Out</p>
              <p className="text-2xl">{stats.sold}</p>
            </div>
            <div className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-xl p-4 text-white">
              <p className="text-sm opacity-90 mb-1">Promoted</p>
              <p className="text-2xl">{stats.promoted}</p>
            </div>
          </div>

          {/* Seller Tutorial Tip */}
          {showSellerTip && (
            <div className="mb-6 bg-gradient-to-r from-[#2ECC71] to-[#27ae60] rounded-2xl p-6 relative overflow-hidden animate-pulse border-2 border-[#229954]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSellerTip(false);
                }}
                className="absolute top-4 right-4 w-10 h-10 bg-white text-[#2ECC71] rounded-full flex items-center justify-center hover:bg-gray-100 hover:scale-110 transition-all z-10 shadow-lg"
                aria-label="Close tip"
              >
                <X size={20} className="stroke-[3]" />
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Package size={36} className="text-[#2ECC71]" />
                </div>
                <div className="flex-1 pr-12">
                  <h3 className="text-white mb-1 flex items-center gap-2"><Info size={20} /> How to Add Products</h3>
                  <p className="text-white text-sm opacity-90">
                    <strong>Click 'Add New Listing'</strong> button above to create a new product. Fill in details like name, price, stock, category, and upload an image!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search your listings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A7C59]"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-3 rounded-xl transition-all ${
                  activeFilter === 'all' ? 'bg-[#4A7C59] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveFilter('active')}
                className={`px-4 py-3 rounded-xl transition-all ${
                  activeFilter === 'active' ? 'bg-[#4A7C59] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setActiveFilter('sold')}
                className={`px-4 py-3 rounded-xl transition-all ${
                  activeFilter === 'sold' ? 'bg-[#4A7C59] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Sold
              </button>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <div
                key={listing.id}
                onClick={() => setSelectedListing(listing)}
                className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group relative"
              >
                {/* Promoted Badge */}
                {listing.promoted && (
                  <div className="absolute top-3 left-3 z-10 bg-[#4A7C59] text-white px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    <TrendingUp size={12} />
                    Promoted
                  </div>
                )}

                {/* Image */}
                <div className="relative h-48 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] overflow-hidden">
                  <ImageWithFallback
                    src={listing.image}
                    alt={listing.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {listing.status === 'Sold' && (
                    <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                      <span className="bg-white text-gray-900 px-4 py-2 rounded-lg">SOLD OUT</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-gray-900 truncate flex-1">{listing.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ml-2 flex-shrink-0 ${
                      listing.status === 'Active' ? 'bg-green-100 text-green-700' :
                      listing.status === 'Low Stock' ? 'bg-orange-100 text-orange-700' :
                      listing.status === 'Sold' ? 'bg-gray-100 text-gray-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {listing.status}
                    </span>
                  </div>

                  <p className="text-[#4A7C59] text-xl mb-3">₱{listing.price}</p>

                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <p className="text-gray-500">Stock</p>
                      <p className="text-gray-900">{listing.stock} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Sold</p>
                      <p className="text-gray-900">{listing.sold} units</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {listing.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart size={14} />
                        {listing.favorites}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">{listing.dateAdded}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package size={32} className="text-gray-400" />
              </div>
              <h3 className="text-gray-900 mb-2">No listings found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery ? 'Try a different search term' : 'Start by adding your first listing'}
              </p>
              {!searchQuery && (
                <button 
                  onClick={() => setShowAddListing(true)}
                  className="px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors inline-flex items-center gap-2"
                >
                  <Plus size={20} />
                  Add New Listing
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}