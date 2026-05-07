import { ImageWithFallback } from './figma/ImageWithFallback';
import { MapPin, User } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Product } from '../context/ProductContext';

interface MarketplaceViewProps {
  products: Product[];
}

export function MarketplaceView({ products }: MarketplaceViewProps) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('all');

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

  const handleNavigate = (productId: string) => {
    navigate(`/product/${productId}`);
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
            className={`px-4 py-2 rounded-full shrink-0 cursor-pointer transition-colors ${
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
            onClick={() => handleNavigate(product.id)}
            onSellerClick={() => navigate(`/seller-profile/${product.seller_id}`, {
              state: { sellerName: product.seller || product.seller_name || '' },
            })}
          />
        ))}
      </div>
    </>
  );
}

function ProductCard({ product, onClick, onSellerClick }: { product: Product; onClick: () => void; onSellerClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group">
      <div className="relative h-56 bg-linear-to-br from-[#7dd3c0] to-[#86bc42] overflow-hidden">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute bottom-3 left-3">
          <span className="px-3 py-1 bg-white bg-opacity-90 text-[#F39C12] rounded-full text-xs">
            {product.category}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-gray-900 mb-2">{product.name}</h3>
        <button
          onClick={e => { e.stopPropagation(); onSellerClick(); }}
          className="flex items-center gap-2 text-gray-600 text-sm mb-1 cursor-pointer hover:text-[#800000] transition-colors"
        >
          <User size={14} />
          <span className="truncate">{product.seller}</span>
        </button>
        <div className="flex items-center gap-2 text-gray-500 text-xs mb-3">
          <MapPin size={14} />
          <span className="truncate">{product.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[#2ECC71]">₱{product.price}</p>
          <button className="px-4 py-2 bg-[#800000] text-white rounded-lg cursor-pointer hover:bg-[#902020] transition-colors text-sm">
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}