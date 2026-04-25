import { ImageWithFallback } from './figma/ImageWithFallback';
import { Heart, MapPin, User } from 'lucide-react';
import { useState } from 'react';
import { ProductDetailsModal } from './ProductDetailsModal';
import { PurchaseConfirmationModal } from './PurchaseConfirmationModal';

interface Product {
  id: string;
  name: string;
  seller: string;
  location: string;
  price: number;
  category: string;
  image: string;
}

interface MarketplaceViewProps {
  products: Product[];
  isLoggedIn?: boolean;
  onLoginPrompt?: () => void;
  savedAddresses?: Array<{ id: string; fullAddress: string; isDefault: boolean }>;
  onPurchase?: (details: any) => void;
  onViewOrders?: () => void;
}

export function MarketplaceView({ products, isLoggedIn = false, onLoginPrompt = () => {}, savedAddresses = [], onPurchase, onViewOrders }: MarketplaceViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [purchaseDetails, setPurchaseDetails] = useState<any>(null);

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'Vegetables', label: 'Vegetables' },
    { id: 'Fruits', label: 'Fruits' },
    { id: 'Grains', label: 'Grains' },
    { id: 'Dairy & Eggs', label: 'Dairy & Eggs' },
    { id: 'Meat & Poultry', label: 'Meat & Poultry' },
    { id: 'Seafood', label: 'Seafood' },
    { id: 'Herbs', label: 'Herbs' },
    { id: 'Pantry', label: 'Pantry' }
  ];

  const filteredProducts = activeCategory === 'all' 
    ? products 
    : products.filter(product => product.category === activeCategory);

  const handlePurchase = (details: any) => {
    // Call parent's onPurchase if provided (for sellers to track purchases)
    if (onPurchase) {
      onPurchase(details);
    }
    // Show confirmation modal
    setPurchaseDetails(details);
    setSelectedProduct(null);
  };

  const handleCloseConfirmation = () => {
    setPurchaseDetails(null);
  };

  return (
    <>
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Browse Marketplace🛍️</h2>
        <p className="text-gray-600">Discover amazing products from campus sellers and local booths</p>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`px-4 py-2 rounded-full flex-shrink-0 transition-colors ${
              activeCategory === category.id
                ? 'bg-[#800000] text-white hover:bg-[#902020]'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-4 gap-6">
        {[...filteredProducts, ...filteredProducts].map((product, index) => (
          <ProductCard 
            key={`${product.id}-${index}`} 
            product={product}
            onClick={() => setSelectedProduct(product)}
          />
        ))}
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onPurchase={handlePurchase}
          isLoggedIn={isLoggedIn}
          onLoginPrompt={onLoginPrompt}
          savedAddresses={savedAddresses}
        />
      )}

      {/* Purchase Confirmation Modal */}
      {purchaseDetails && (
        <PurchaseConfirmationModal
          purchaseDetails={purchaseDetails}
          onClose={handleCloseConfirmation}
          onViewOrders={onViewOrders}
        />
      )}
    </>
  );
}

function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group">
      <div className="relative h-56 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] overflow-hidden">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <button className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-md">
          <Heart size={18} className="text-gray-600" />
        </button>
        <div className="absolute bottom-3 left-3">
          <span className="px-3 py-1 bg-white bg-opacity-90 text-[#F39C12] rounded-full text-xs">
            {product.category}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-gray-900 mb-2">{product.name}</h3>
        <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
          <User size={14} />
          <span className="truncate">{product.seller}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-500 text-xs mb-3">
          <MapPin size={14} />
          <span className="truncate">{product.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[#2ECC71]">₱{product.price}</p>
          <button className="px-4 py-2 bg-[#800000] text-white rounded-lg hover:bg-[#902020] transition-colors text-sm">
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}