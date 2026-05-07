import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Star, MapPin, Calendar, Package, TrendingUp, MessageCircle, Loader2 } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { supabase } from '../utils/supabase';


interface PublicSellerProfileProps {
  sellerId: string;
  sellerName: string;
  onClose: () => void;
  onChatSeller?: (sellerId: string) => void;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  buyer?: { name: string };
  products?: { name: string };
}

interface SellerProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  promoted?: boolean;
}

export function PublicSellerProfile({ sellerId, sellerName, onClose, onChatSeller }: PublicSellerProfileProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'products' | 'ratings'>('products');
  const [sellerData, setSellerData] = useState({
    name: sellerName,
    avatar: undefined as string | undefined,
    location: '—',
    memberSince: '—',
    activeListings: 0,
    ratingSum: 0,
    ratingCount: 0,
    description: 'Local seller on Agrikultivate.',
  });
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadSeller = async () => {
      setIsLoading(true);
      const [userResult, productsResult] = await Promise.all([
        supabase
          .from('users')
          .select('name, profile_picture, created_at, rating_sum, rating_count')
          .eq('id', sellerId)
          .single(),
        supabase
          .from('products')
          .select('id, name, price, image, is_active')
          .eq('seller_id', sellerId)
          .eq('is_active', true),
      ]);

      if (!isMounted) return;

      const user = userResult.data;
      const sellerProducts = (productsResult.data || []).map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
      }));

      const memberSince = user?.created_at
        ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : '—';

      setSellerData(prev => ({
        ...prev,
        name: user?.name || prev.name,
        avatar: user?.profile_picture || prev.avatar,
        memberSince,
        activeListings: sellerProducts.length,
        ratingSum: user?.rating_sum ?? 0,
        ratingCount: user?.rating_count ?? 0,
      }));
      setProducts(sellerProducts);
      setIsLoading(false);
    };

    loadSeller();
    return () => { isMounted = false; };
  }, [sellerId, sellerName]);

  // Load reviews when the ratings tab is activated
  useEffect(() => {
    if (activeTab !== 'ratings') return;
    let isMounted = true;

    const loadReviews = async () => {
      setReviewsLoading(true);
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          id, rating, comment, created_at, product_id, order_id, buyer_id, seller_id,
          buyer:users!reviews_buyer_id_fkey ( name, profile_picture ),
          products ( name )
        `)
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false });

      if (!isMounted) return;
      if (!error && data) setReviews(data as unknown as Review[]);
      setReviewsLoading(false);
    };

    loadReviews();
    return () => { isMounted = false; };
  }, [activeTab, sellerId]);

  const averageRating = sellerData.ratingCount > 0
    ? (sellerData.ratingSum / sellerData.ratingCount).toFixed(1)
    : '—';

  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));

  const renderStars = (rating: number, size = 16) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= rating ? 'fill-[#F39C12] text-[#F39C12]' : 'text-gray-300'}
        />
      ))}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl rounded-4xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl border border-[#E8EDE8]"
        onClick={e => e.stopPropagation()}
      >
        {/* ── Header Banner ── */}
        <div className="relative bg-linear-to-r from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] p-8 shrink-0 overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_45%)]" />
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md border border-white/10"
          >
            <X size={20} />
          </button>

          <div className="flex items-end gap-6 mb-6">
            <Avatar className="w-28 h-28 border-4 border-white shadow-lg bg-white shrink-0">
              <AvatarImage src={sellerData.avatar} alt={sellerData.name} className="object-cover" />
              <AvatarFallback className="text-3xl bg-linear-to-br from-[#2C3E2E] to-[#4A7C59] text-white font-black">
                {getInitials(sellerData.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <h2 className="text-white text-2xl font-extrabold mb-1">{sellerData.name}</h2>
              <p className="text-white/75 text-sm mb-3 max-w-2xl leading-relaxed">{sellerData.description}</p>
              <div className="flex items-center gap-5 text-sm text-white/80 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} /> {sellerData.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar size={13} /> Member since {sellerData.memberSince}
                </span>
              </div>
            </div>

            {onChatSeller && (
              <button
                onClick={() => onChatSeller(sellerId)}
                className="px-5 py-2.5 bg-white text-[#4A7C59] rounded-2xl hover:bg-[#F8FBF8] transition-colors flex items-center gap-2 font-black text-sm shrink-0 shadow-lg shadow-black/10 border border-white/20"
              >
                <MessageCircle size={16} /> Contact Seller
              </button>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/12 backdrop-blur-sm rounded-2xl p-4 text-center text-white border border-white/10">
              <p className="text-xs opacity-75 mb-1 uppercase tracking-[0.2em] font-black">Active Listings</p>
              <p className="text-2xl font-black">{sellerData.activeListings}</p>
            </div>
            <div className="bg-white/12 backdrop-blur-sm rounded-2xl p-4 text-center text-white border border-white/10">
              <p className="text-xs opacity-75 mb-1 uppercase tracking-[0.2em] font-black">Average Rating</p>
              <div className="flex items-center justify-center gap-2">
                <p className="text-2xl font-black">{averageRating}</p>
                {sellerData.ratingCount > 0 && <Star size={18} className="fill-white text-white" />}
              </div>
            </div>
            <div className="bg-white/12 backdrop-blur-sm rounded-2xl p-4 text-center text-white border border-white/10">
              <p className="text-xs opacity-75 mb-1 uppercase tracking-[0.2em] font-black">Total Reviews</p>
              <p className="text-2xl font-black">{sellerData.ratingCount}</p>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="border-b border-[#E8EDE8] px-8 shrink-0 bg-white">
          <div className="flex gap-6">
            {([
              { id: 'products', label: 'Products', icon: Package, count: products.length },
              { id: 'ratings', label: 'Reviews', icon: Star, count: sellerData.ratingCount },
            ] as const).map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 cursor-pointer transition-colors flex items-center gap-2 text-sm font-semibold ${
                  activeTab === tab.id
                    ? 'border-[#4A7C59] text-[#4A7C59]'
                    : 'border-transparent text-[#6B7C6E] hover:text-[#2C3E2E]'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
                <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === tab.id ? 'bg-[#F0F7F0] text-[#4A7C59]' : 'bg-[#F8FAF8] text-[#6B7C6E]'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#F8FAF8]">

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
              {isLoading && (
                <div className="col-span-4 flex items-center justify-center py-16 text-[#9BAD9B]">
                  <Loader2 className="animate-spin mr-2" size={20} /> Loading products…
                </div>
              )}
              {!isLoading && products.length === 0 && (
                <div className="col-span-4 text-center py-16">
                  <Package size={40} className="text-[#D4E8D4] mx-auto mb-3" />
                  <p className="text-[#6B7C6E] text-sm font-medium">No active products yet.</p>
                </div>
              )}
              {!isLoading && products.map((product) => (
                <button
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="bg-white border border-[#E8EDE8] rounded-3xl overflow-hidden hover:shadow-xl hover:border-[#D4E8D4] transition-all cursor-pointer group text-left shadow-sm"
                >
                  {product.promoted && (
                    <div className="absolute top-3 left-3 z-10 bg-[#4A7C59] text-white px-2.5 py-1 rounded-full text-[10px] flex items-center gap-1 font-black uppercase tracking-widest shadow-lg shadow-black/10">
                      <TrendingUp size={10} /> Promoted
                    </div>
                  )}
                  <div className="h-36 bg-linear-to-br from-[#F8FBF8] to-[#E8F4E8] overflow-hidden relative">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[#2C3E2E] font-black text-sm mb-1 truncate">{product.name}</p>
                    <p className="text-[#4A7C59] font-black">₱{product.price.toLocaleString()}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Ratings Tab */}
          {activeTab === 'ratings' && (
            <div>
              {/* Rating Summary Card */}
              {!reviewsLoading && reviews.length > 0 && (
                <div className="bg-linear-to-br from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] rounded-3xl p-8 text-white mb-8 shadow-xl">
                  <div className="grid grid-cols-2 gap-8">
                    <div className="text-center">
                      <p className="text-6xl font-black mb-2">{averageRating}</p>
                      <div className="flex items-center justify-center mb-2">
                        {renderStars(Math.round(sellerData.ratingSum / sellerData.ratingCount), 20)}
                      </div>
                      <p className="text-sm opacity-80">Based on {sellerData.ratingCount} review{sellerData.ratingCount !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="space-y-2 self-center">
                      {ratingDistribution.map(({ star, count }) => {
                        const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-3">
                            <span className="text-sm w-8 text-right">{star} ⭐</span>
                            <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-white rounded-full transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-sm w-5 text-right opacity-80">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Loading state */}
              {reviewsLoading && (
                <div className="flex items-center justify-center py-16 text-[#9BAD9B]">
                  <Loader2 className="animate-spin mr-2" size={20} /> Loading reviews…
                </div>
              )}

              {/* Empty state */}
              {!reviewsLoading && reviews.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#D4E8D4] shadow-sm">
                  <Star size={40} className="text-[#D4E8D4] mx-auto mb-3" />
                  <p className="text-[#2C3E2E] font-black mb-1">No reviews yet</p>
                  <p className="text-[#6B7C6E] text-sm">This seller hasn't received any reviews yet.</p>
                </div>
              )}

              {/* Reviews List */}
              {!reviewsLoading && reviews.length > 0 && (
                <div className="space-y-4">
                  {reviews.map((review) => {
                    const buyerName = (review.buyer as any)?.name ?? 'Anonymous';
                    const productName = (review.products as any)?.name ?? '—';
                    const dateStr = new Date(review.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric',
                    });
                    const initials = buyerName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

                    return (
                      <div
                        key={review.id}
                        className="bg-white border border-[#E8EDE8] rounded-3xl p-6 hover:shadow-lg transition-all"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 bg-linear-to-br from-[#2C3E2E] to-[#4A7C59] rounded-full flex items-center justify-center text-white font-black text-sm shrink-0">
                              {initials}
                            </div>
                            <div>
                              <p className="text-[#2C3E2E] font-black text-sm">{buyerName}</p>
                              <p className="text-[#9BAD9B] text-xs">{dateStr}</p>
                            </div>
                          </div>
                          {renderStars(review.rating)}
                        </div>
                        {review.comment && (
                          <p className="text-[#6B7C6E] text-sm leading-relaxed mb-2">{review.comment}</p>
                        )}
                        <p className="text-[#9BAD9B] text-xs flex items-center gap-1">
                          <Package size={11} /> Product: {productName}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}