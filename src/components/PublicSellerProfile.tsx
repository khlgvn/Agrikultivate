import { useEffect, useState } from 'react';
import { X, Star, MapPin, Calendar, Package, TrendingUp, MessageCircle } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { supabase } from '../utils/supabase';
// import defaultAvatar from 'figma:asset/57d22bae65f00843a07dd49ecc9666ad3683ad27.png';


interface Rating {
  id: string;
  buyerName: string;
  rating: number;
  comment: string;
  date: string;
  productName: string;
}

interface PublicSellerProfileProps {
  sellerId: string;
  sellerName: string;
  onClose: () => void;
}

interface SellerProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  promoted?: boolean;
}

export function PublicSellerProfile({ sellerId, sellerName, onClose }: PublicSellerProfileProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'ratings'>('products');
  const [sellerData, setSellerData] = useState({
    name: sellerName,
    avatar: undefined as string | undefined,
    location: 'MSU-IIT Campus',
    memberSince: '—',
    totalSales: 0,
    activeListings: 0,
    averageRating: 0,
    totalRatings: 0,
    responseRate: '—',
    description: 'Local seller on Agrikultivate.',
    badge: ''
  });
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadSeller = async () => {
      setIsLoading(true);
      const [userResult, productsResult] = await Promise.all([
        supabase
          .from('users')
          .select('name, profile_picture, created_at')
          .eq('id', sellerId)
          .single(),
        supabase
          .from('products')
          .select('id, name, price, image, is_active')
          .eq('seller_id', sellerId)
          .eq('is_active', true)
      ]);

      if (!isMounted) return;

      const user = userResult.data;
      const sellerProducts = (productsResult.data || []).map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image
      }));

      const memberSince = user?.created_at
        ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : '—';

      setSellerData(prev => ({
        ...prev,
        name: user?.name || prev.name,
        avatar: user?.profile_picture || prev.avatar,
        memberSince,
        activeListings: sellerProducts.length
      }));
      setProducts(sellerProducts);
      setIsLoading(false);
    };

    loadSeller();
    return () => { isMounted = false; };
  }, [sellerId, sellerName]);

  const ratings: Rating[] = [
    {
      id: 1,
      buyerName: 'Juan Cruz',
      rating: 5,
      comment: 'Great seller! Very responsive and the item was exactly as described. Highly recommended!',
      date: 'Nov 14, 2025',
      productName: 'Campus Hoodie'
    },
    {
      id: 2,
      buyerName: 'Maria Santos',
      rating: 5,
      comment: 'Fast transaction and friendly seller. Will definitely buy again!',
      date: 'Nov 12, 2025',
      productName: 'Study Planner'
    },
    {
      id: 3,
      buyerName: 'Pedro Reyes',
      rating: 4,
      comment: 'Good quality product. Seller was easy to deal with.',
      date: 'Nov 10, 2025',
      productName: 'Vintage Tote Bag'
    },
    {
      id: 4,
      buyerName: 'Anna Garcia',
      rating: 5,
      comment: 'Excellent! Very professional and accommodating. Love the item!',
      date: 'Nov 8, 2025',
      productName: 'Handmade Earrings'
    },
    {
      id: 5,
      buyerName: 'Carlo Reyes',
      rating: 4,
      comment: 'Good transaction overall. Seller was polite and on time.',
      date: 'Nov 5, 2025',
      productName: 'Denim Jacket'
    }
  ];

  const products = [
    {
      id: 1,
      name: 'Campus Hoodie - Navy',
      price: 550,
      image: 'https://images.unsplash.com/photo-1760126130338-4e6c9043ee2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob29kaWUlMjBjbG90aGluZyUyMGZhc2hpb258ZW58MXx8fHwxNzYyOTM5ODY4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      promoted: true
    },
    {
      id: 2,
      name: 'Study Planner',
      price: 200,
      image: 'https://images.unsplash.com/photo-1607702545809-41caf57f82c8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGFubmVyJTIwbm90ZWJvb2slMjBzdHVkeXxlbnwxfHx8fDE3NjMwNDAwNDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 3,
      name: 'Vintage Tote Bag',
      price: 450,
      image: 'https://images.unsplash.com/photo-1727691038583-bd59f477bb4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwdG90ZSUyMGJhZ3xlbnwxfHx8fDE3NjMwNDAwMzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 4,
      name: 'Handmade Earrings',
      price: 150,
      image: 'https://images.unsplash.com/photo-1573227895118-8f8fa1172a09?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kbWFkZSUyMGVhcnJpbmdzJTIwamV3ZWxyeXxlbnwxfHx8fDE3NjMwMzcxNjJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={star <= rating ? "fill-[#F39C12] text-[#F39C12]" : "text-gray-300"}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="relative h-64 bg-gradient-to-r from-[#2ECC71] to-[#27AE60] p-8 flex items-end">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/30 text-white rounded-full transition-colors backdrop-blur-md"
          >
            <X size={20} />
          </button>
          
          <div className="flex items-end gap-6 w-full">
            <Avatar className="w-32 h-32 border-4 border-white shadow-lg bg-white shrink-0">
              <AvatarImage src={sellerData.avatar} alt={sellerData.name} className="object-cover" />
              <AvatarFallback className="text-4xl bg-gray-100 text-gray-600 font-bold">
                {getInitials(sellerData.name)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-white">{sellerData.name}</h2>
                {sellerData.badge && (
                  <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-xs">
                    ⭐ {sellerData.badge}
                  </span>
                )}
              </div>
              <p className="text-white text-opacity-90 text-sm mb-3">{sellerData.description}</p>
              <div className="flex items-center gap-4 text-sm text-white text-opacity-90">
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {sellerData.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  Member since {sellerData.memberSince}
                </span>
              </div>
            </div>
            <button className="px-6 py-3 bg-white text-[#2ECC71] rounded-xl hover:bg-opacity-90 transition-colors flex items-center gap-2">
              <MessageCircle size={18} />
              Contact Seller
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white bg-opacity-10 rounded-xl p-4 text-center">
              <p className="text-xs opacity-80 mb-1">Total Sales</p>
              <p className="text-2xl">{sellerData.totalSales}</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-xl p-4 text-center">
              <p className="text-xs opacity-80 mb-1">Active Listings</p>
              <p className="text-2xl">{sellerData.activeListings}</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-xl p-4 text-center">
              <p className="text-xs opacity-80 mb-1">Average Rating</p>
              <div className="flex items-center justify-center gap-2">
                <p className="text-2xl">{sellerData.averageRating}</p>
                <Star size={20} className="fill-white text-white" />
              </div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-xl p-4 text-center">
              <p className="text-xs opacity-80 mb-1">Response Rate</p>
              <p className="text-2xl">{sellerData.responseRate}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-8">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('products')}
              className={`py-4 px-2 border-b-2 transition-colors ${
                activeTab === 'products'
                  ? 'border-[#2ECC71] text-[#2ECC71]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Package size={18} />
                Products ({products.length})
              </div>
            </button>
            <button
              onClick={() => setActiveTab('ratings')}
              className={`py-4 px-2 border-b-2 transition-colors ${
                activeTab === 'ratings'
                  ? 'border-[#2ECC71] text-[#2ECC71]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Star size={18} />
                Ratings ({sellerData.totalRatings})
              </div>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-4 gap-6">
              {isLoading && (
                <div className="col-span-4 text-center text-sm text-gray-500">Loading products…</div>
              )}
              {!isLoading && products.length === 0 && (
                <div className="col-span-4 text-center text-sm text-gray-500">No active products yet.</div>
              )}
              {!isLoading && products.map((product) => (
                <div key={product.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group relative">
                  {product.promoted && (
                    <div className="absolute top-3 left-3 z-10 bg-[#F39C12] text-white px-3 py-1 rounded-full text-xs flex items-center gap-1">
                      <TrendingUp size={12} />
                      Promoted
                    </div>
                  )}
                  <div className="h-40 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] overflow-hidden">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-gray-900 mb-2 truncate">{product.name}</p>
                    <p className="text-[#2ECC71] text-xl">₱{product.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Ratings Tab */}
          {activeTab === 'ratings' && (
            <div>
              {/* Rating Summary */}
              <div className="bg-gradient-to-br from-[#F39C12] to-[#e67e22] rounded-2xl p-8 text-white mb-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="text-center">
                    <p className="text-6xl mb-2">{sellerData.averageRating}</p>
                    <div className="flex items-center justify-center mb-2">
                      {renderStars(Math.round(sellerData.averageRating))}
                    </div>
                    <p className="text-sm opacity-90">Based on {sellerData.totalRatings} reviews</p>
                  </div>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = ratings.filter(r => r.rating === star).length;
                      const percentage = (count / ratings.length) * 100;
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <span className="text-sm w-8">{star} ⭐</span>
                          <div className="flex-1 h-2 bg-white bg-opacity-20 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-white rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-sm w-8">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-4">
                {ratings.map((review) => (
                  <div key={review.id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#2ECC71] bg-opacity-10 rounded-full flex items-center justify-center">
                          <span className="text-lg">👤</span>
                        </div>
                        <div>
                          <p className="text-gray-900">{review.buyerName}</p>
                          <p className="text-gray-600 text-sm">{review.date}</p>
                        </div>
                      </div>
                      {renderStars(review.rating)}
                    </div>
                    <p className="text-gray-700 mb-2">{review.comment}</p>
                    <p className="text-gray-500 text-sm">Product: {review.productName}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}