import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, MapPin, ShoppingCart, Zap, Minus, Plus, Star,
  Package, Shield, TrendingUp, MessageCircle, Loader2, CheckCircle, ShoppingBag
} from 'lucide-react';
import QuantityInquiryModal from './QuantityInquiryModal';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';
import { BuyNowConfirmModal } from './BuyNowConfirmModal';
import { useProducts } from '../context/ProductContext';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import { GCashPaymentModal } from './GCashPaymentModal';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getInitials } from './ui/utils';
import { useChatState } from '../context/ChatContext';
import { UNITS, UNIT_OPTIONS, getUnitDisplay, getCompatibleUnits, convert, formatQty, unitType } from '../lib/measurements';

interface ProductDetailsPageProps {
  isLoggedIn: boolean;
  onLoginPrompt: () => void;
  onPurchase: (purchaseDetails: any) => void;
  onChatSeller?: (sellerId?: string) => void;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  buyer?: { name?: string; profile_picture?: string };
}

export function ProductDetailsPage({
  isLoggedIn,
  onLoginPrompt,
  onPurchase,
  onChatSeller,
}: ProductDetailsPageProps) {
  const navigate = useNavigate();
  const { productId } = useParams();
  const { userId } = useAuth();
  const { openChat } = useChatState();
  const { products, isLoading, purchase, addToCart } = useProducts();
  const product = useMemo(() => products.find(p => p.id === productId), [products, productId]);
  const baseUnit = product?.base_unit || 'pieces';
  const compatibleUnits = useMemo(() => getCompatibleUnits(baseUnit), [baseUnit]);

  const [quantity, setQuantity] = useState(1);
  const [quantityInput, setQuantityInput] = useState('1');
  const [selectedUnit, setSelectedUnit] = useState('pieces');
  const [selectionMode, setSelectionMode] = useState<'bundle' | 'custom'>((product?.bundles?.length || 0) > 0 ? 'bundle' : 'custom');
  const [selectedBundle, setSelectedBundle] = useState(product?.bundles?.[0] ?? null);
  const [bundleLabel, setBundleLabel] = useState<string | undefined>(product?.bundles?.[0]?.label);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'cod'>('gcash');
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showBuyConfirm, setShowBuyConfirm] = useState(false);
  const [showGCashModal, setShowGCashModal] = useState(false);
  const [gcashSeller, setGcashSeller] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  // isCustomQty is derived from selectionMode below (after product guard)
  const [sellerProfile, setSellerProfile] = useState<{ name: string; avatar?: string; ratingSum: number; ratingCount: number } | null>(null);
  const [sellerLocation, setSellerLocation] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showInquiry, setShowInquiry] = useState(false);

  // Derived state and useMemo hooks must be above early returns
  const maxStock = product?.available_stock ?? 50;
  const isCustomQty = selectionMode === 'custom';

  const pricePerSelectedUnit = useMemo(() => {
    const def = UNITS[selectedUnit];
    return def ? (product?.price || 0) * def.toBase : (product?.price || 0);
  }, [product?.price, selectedUnit]);

  const displayStock = useMemo(() => {
    const conv = convert(maxStock, baseUnit, selectedUnit);
    return isNaN(conv) ? maxStock : parseFloat(conv.toFixed(2));
  }, [maxStock, baseUnit, selectedUnit]);

  const effectiveQty  = selectionMode === 'bundle' ? (selectedBundle?.quantity ?? 1) : quantity;
  const effectiveUnit = selectionMode === 'bundle' ? (selectedBundle?.unit ?? baseUnit) : selectedUnit;

  const totalPrice = useMemo(() => {
    const unitDef = UNITS[effectiveUnit];
    const perBase = unitDef ? (product?.price || 0) * unitDef.toBase : (product?.price || 0);
    return perBase * effectiveQty;
  }, [product?.price, effectiveQty, effectiveUnit]);

  useEffect(() => {
    setSelectedUnit(product?.base_unit || 'pieces');
  }, [product?.base_unit]);

  useEffect(() => {
    if (isLoggedIn && userId) {
      supabase.from('addresses').select('*').eq('user_id', userId).then(({ data }) => {
        if (data) {
          setSavedAddresses(data);
          const def = data.find(a => a.is_default) || data[0];
          if (def) setSelectedAddressId(def.id);
        }
      });
    }
  }, [isLoggedIn, userId]);

  useEffect(() => {
    if (!product?.seller_id) return;
    supabase
      .from('users')
      .select('name, profile_picture, rating_sum, rating_count')
      .eq('id', product.seller_id)
      .single()
      .then(({ data }) => {
        if (data) {
          setSellerProfile({
            name: data.name,
            avatar: data.profile_picture || undefined,
            ratingSum: data.rating_sum ?? 0,
            ratingCount: data.rating_count ?? 0,
          });
        }
      });

    supabase
      .from('addresses')
      .select('city, province')
      .eq('user_id', product.seller_id)
      .eq('is_default', true)
      .single()
      .then(({ data }) => {
        if (data?.city && data?.province) {
          setSellerLocation(`${data.city}, ${data.province}`);
        } else {
          setSellerLocation(null);
        }
      });
  }, [product?.seller_id]);

  useEffect(() => {
    if (!product?.id) return;
    let isMounted = true;
    const loadReviews = async () => {
      setReviewsLoading(true);
      const { data, error } = await supabase
        .from('reviews')
        .select('id, rating, comment, created_at, buyer:users!reviews_buyer_id_fkey(name, profile_picture)')
        .eq('product_id', product.id)
        .order('created_at', { ascending: false });

      if (!isMounted) return;
      if (!error && data) setReviews(data as Review[]);
      setReviewsLoading(false);
    };

    loadReviews();
    return () => { isMounted = false; };
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#9BAD9B]">
        <Loader2 size={20} className="animate-spin mr-2" /> Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] p-10 text-center">
        <p className="text-[#2C3E2E] font-black text-xl mb-2">Product not found</p>
        <p className="text-[#9BAD9B] text-sm font-bold mb-6">Try returning to the marketplace.</p>
        <button
          onClick={() => navigate('/marketplace')}
          className="px-6 py-3 rounded-2xl bg-[#4A7C59] text-white text-sm font-black"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  // (Moved reactive useMemo calculations to top of component to fix hooks order)
  const productImages = (product.images?.length ? product.images : [product.image]).filter(Boolean).slice(0, 4);
  const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = reviews.length > 0 ? (ratingSum / reviews.length).toFixed(1) : '—';
  const sellerDisplayName = sellerProfile?.name || product.seller_name || 'Seller';
  const sellerAverageRating = sellerProfile && sellerProfile.ratingCount > 0
    ? (sellerProfile.ratingSum / sellerProfile.ratingCount).toFixed(1)
    : averageRating;
  const sellerReviewCount = sellerProfile?.ratingCount ?? reviews.length;
  const locationLabel = sellerLocation || product.location || 'Location not specified';

  const renderStars = (rating: number, size = 14) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= rating ? 'fill-[#E8C547] text-[#E8C547]' : 'text-gray-300'}
        />
      ))}
    </div>
  );

  const handleQuantityChange = (change: number) => {
    const newQuantity = Math.max(1, Math.min(maxStock, quantity + change));
    setQuantity(newQuantity);
    setQuantityInput(String(newQuantity));
  };

  const handleQuantityInput = (raw: string) => {
    setQuantityInput(raw);
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed)) {
      setQuantity(Math.max(1, Math.min(maxStock, parsed)));
    }
  };

  const handleQuantityBlur = () => {
    const parsed = parseInt(quantityInput, 10);
    const clamped = isNaN(parsed) ? 1 : Math.max(1, Math.min(maxStock, parsed));
    setQuantity(clamped);
    setQuantityInput(String(clamped));
  };

  const handleAddToCart = () => {
    if (!isLoggedIn) { onLoginPrompt(); return; }
    const reqBase = convert(effectiveQty, effectiveUnit, baseUnit);
    if (!isNaN(reqBase) && reqBase > maxStock) {
      const avail = convert(maxStock, baseUnit, effectiveUnit);
      setQtyError(`Only ${formatQty(avail)} ${effectiveUnit} available`);
      return;
    }
    setQtyError(null);
    addToCart(product, effectiveQty, effectiveUnit, bundleLabel);
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 1400);
  };

  const handleBuyNow = () => {
    if (!isLoggedIn) { onLoginPrompt(); return; }
    const reqBase = convert(effectiveQty, effectiveUnit, baseUnit);
    if (!isNaN(reqBase) && reqBase > maxStock) {
      const avail = convert(maxStock, baseUnit, effectiveUnit);
      setQtyError(`Only ${formatQty(avail)} ${effectiveUnit} available`);
      return;
    }
    setQtyError(null);
    if (!selectedAddressId) {
      toast.error('Please select a delivery address in your profile settings');
      return;
    }
    setShowBuyConfirm(true);
  };

  const handleConfirmPurchaseClick = async () => {
    if (paymentMethod === 'gcash') {
      setIsSubmitting(true);
      const { data } = await supabase.from('users').select('gcash_qr_url, phone_number, gcash_number').eq('id', product.seller_id).single();
      setGcashSeller({
        id: product.seller_id,
        name: sellerDisplayName,
        amount: totalPrice,
        qrUrl: data?.gcash_qr_url,
        phone: data?.gcash_number || data?.phone_number || null,
      });
      setShowBuyConfirm(false);
      setShowGCashModal(true);
      setIsSubmitting(false);
    } else {
      executePurchase();
    }
  };

  const executePurchase = async (receipts?: Record<string, string>) => {
    setIsSubmitting(true);
    setShowBuyConfirm(false);
    setShowGCashModal(false);

    const addr = savedAddresses.find(a => a.id === selectedAddressId);
    const deliveryAddress = addr?.full_address || 'Default Address';
    const receiptUrl = receipts ? receipts[product.seller_id] : undefined;

    try {
      const result = await purchase({ product, quantity: effectiveQty, unit: effectiveUnit, bundleLabel, paymentMethod, deliveryAddress, addressId: selectedAddressId, receiptUrl });
        if (result) {
          onPurchase({
            product,
            quantity,
            unit: selectedUnit,
            paymentMethod,
            deliveryAddress,
            totalAmount: result.total,
          orderId: result.order_id,
        });
      }
    } catch {
      // error handled in purchase()
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-white border-2 border-[#E8EDE8] flex items-center justify-center hover:border-[#4A7C59] transition-all"
        >
          <ArrowLeft size={18} className="text-[#4A7C59]" />
        </button>
        <div>
          <p className="text-[#9BAD9B] text-xs font-black uppercase tracking-widest">Product Details</p>
          <h1 className="text-[#2C3E2E] text-xl font-black tracking-tight">{product.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
        <div className="flex flex-col gap-6">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-[#F8FBF8] border-2 border-[#F0F7F0] shadow-inner group">
            {!imgLoaded && <div className="absolute inset-0 skeleton" />}
            <ImageWithFallback
              src={productImages[activeImageIndex]}
              alt={product.name}
              className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImgLoaded(true)}
            />
            <button
              onClick={() => setIsFavorited(!isFavorited)}
              className={`absolute top-5 right-5 w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300 backdrop-blur-md ${
                isFavorited ? 'bg-[#4A7C59] text-white' : 'bg-white/90 text-[#9BAD9B] hover:text-[#4A7C59]'
              }`}
            >
              <Heart size={20} fill={isFavorited ? 'currentColor' : 'none'} />
            </button>
            <div className="absolute bottom-5 left-5">
              <span className="px-4 py-2 bg-[#4A7C59] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">
                {product.category}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {productImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => { setActiveImageIndex(idx); setImgLoaded(false); }}
                className={`rounded-2xl overflow-hidden aspect-square border-4 transition-all duration-300 ${
                  activeImageIndex === idx ? 'border-[#4A7C59] shadow-md scale-95' : 'border-[#F0F7F0] opacity-60 hover:opacity-100'
                }`}
              >
                <ImageWithFallback src={img} alt="Thumbnail" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="p-6 bg-[#F8FAF8] rounded-3xl border-2 border-[#F0F7F0]">
            <button
              onClick={() => navigate(`/seller-profile/${product.seller_id}`, {
                state: { sellerName: sellerDisplayName },
              })}
              className="w-full flex items-center justify-between mb-6 text-left rounded-2xl p-2 -m-2 cursor-pointer hover:bg-white/60 transition-colors"
            >
              <div className="flex items-center gap-4">
                <Avatar className="w-14 h-14 border-2 border-white shadow-lg">
                  <AvatarImage src={sellerProfile?.avatar} alt={sellerDisplayName} className="object-cover" />
                  <AvatarFallback className="bg-linear-to-br from-[#4A7C59] to-[#7FB069] text-white text-sm font-black">
                    {getInitials(sellerDisplayName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[#2C3E2E] font-black text-base">{sellerDisplayName}</p>
                  <div className="flex items-center gap-1.5">
                    <Star size={14} className="text-[#E8C547] fill-[#E8C547]" />
                    <span className="text-[#6B7C6E] text-xs font-bold">{sellerAverageRating} • {sellerReviewCount} Reviews</span>
                  </div>
                </div>
              </div>
              <span className="text-[#4A7C59] text-xs font-black uppercase tracking-widest">View profile</span>
            </button>
            <div className="flex items-center gap-2.5 text-[#6B7C6E] font-bold text-sm mb-6 bg-white p-4 rounded-2xl border border-[#E8EDE8]">
              <MapPin size={18} className="text-[#4A7C59]" />
              <span>{locationLabel}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  openChat(product.seller_id, {
                    productId: product.id,
                    productName: product.name,
                    productImage: product.image,
                    productPrice: product.price,
                  });
                  onChatSeller?.(product.seller_id);
                }}
                className="w-full py-4 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#3D6B4A] active:scale-95 transition-all font-black text-sm shadow-lg shadow-[#4A7C59]/25 flex items-center justify-center gap-2 group border-2 border-[#4A7C59]"
              >
                <MessageCircle size={18} className="group-hover:scale-110 transition-transform" />
                Chat Now
              </button>
              <button
                onClick={() => setShowInquiry(true)}
                className="w-full py-4 bg-white text-[#4A7C59] rounded-2xl hover:bg-[#F0F7F0] active:scale-95 transition-all font-black text-sm border-2 border-[#4A7C59] flex items-center justify-center gap-2 group"
              >
                <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
                Inquire
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div>
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="text-[#2C3E2E] text-4xl font-black leading-tight tracking-tight">{product.name}</h2>
            </div>
            <div className="flex items-center gap-6 mb-8">
              <div className="flex items-center gap-2.5 bg-[#FDF8E6] px-4 py-2 rounded-xl border border-[#F4E094]">
                <Star size={18} className="text-[#E8C547] fill-[#E8C547]" />
                <span className="text-[#2C3E2E] font-black text-sm">{averageRating}</span>
                <span className="text-[#9BAD9B] text-xs font-bold">({reviews.length} reviews)</span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#F0F7F0] px-4 py-2 rounded-xl border border-[#D4E8D4]">
                <TrendingUp size={18} className="text-[#4A7C59]" />
                <span className="text-[#4A7C59] font-black text-sm">Popular</span>
              </div>
            </div>

            <div className="p-8 bg-[#F0F7F0] rounded-4xl border-2 border-[#D4E8D4] mb-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#4A7C59]/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
              <p className="text-[#4A7C59] text-xs font-black uppercase tracking-[0.2em] mb-2">Price per {selectedUnit}</p>
              <p className="text-[#4A7C59] text-5xl font-black tracking-tighter">₱{pricePerSelectedUnit.toLocaleString()}</p>
            </div>

            <div className="space-y-6 mb-8">
              <div className="bg-white p-6 rounded-2xl border-2 border-[#F0F7F0]">
                <p className="text-[#2C3E2E] font-black text-sm mb-3">Product Description</p>
                <p className="text-[#6B7C6E] text-sm leading-relaxed font-medium">
                  {product.description || 'Grown with organic practices and delivered fresh for maximum flavor.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-2xl border-2 border-[#F0F7F0] flex items-center gap-3">
                  <Package className="text-[#4A7C59]" size={20} />
                  <div>
                    <p className="text-[#2C3E2E] text-xs font-black uppercase tracking-wider">Availability</p>
                      <p className="text-[#6B7C6E] text-sm font-bold">{formatQty(displayStock)} {selectedUnit} in stock</p>
                  </div>
                </div>
                <div className="p-4 bg-white rounded-2xl border-2 border-[#F0F7F0] flex items-center gap-3">
                  <Shield className="text-[#4A7C59]" size={20} />
                  <div>
                    <p className="text-[#2C3E2E] text-xs font-black uppercase tracking-wider">Quality</p>
                    <p className="text-[#6B7C6E] text-sm font-bold">A+ Grade</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[#2C3E2E] text-sm font-black uppercase tracking-wider">Select Quantity</p>
                  <span className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-wider">Max {formatQty(displayStock)} {selectedUnit}</span>
                </div>

                {product.bundles && product.bundles.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                    {product.bundles.map((bundle, bIdx) => {
                      const bUnit = bundle.unit || baseUnit;
                      const bBase = convert(bundle.quantity, bUnit, baseUnit);
                      const isSelected = selectionMode === 'bundle' && selectedBundle?.label === bundle.label;
                      const isOutOfStock = !isNaN(bBase) && bBase > maxStock;
                      return (
                        <button
                          key={bIdx}
                          disabled={isOutOfStock}
                          onClick={() => {
                            setSelectionMode('bundle');
                            setSelectedBundle(bundle);
                            setBundleLabel(bundle.label);
                            setQuantity(bundle.quantity);
                            setQuantityInput(String(bundle.quantity));
                            setSelectedUnit(bUnit);
                          }}
                          className={`p-4 rounded-2xl border-2 transition-all text-left relative overflow-hidden group ${
                            isSelected
                              ? 'border-[#4A7C59] bg-[#F0F7F0] shadow-md'
                              : isOutOfStock
                                ? 'border-[#F0F7F0] bg-gray-50 opacity-50 cursor-not-allowed'
                                : 'border-[#E8EDE8] bg-white hover:border-[#4A7C59]/30'
                          }`}
                        >
                          <p className={`font-black text-sm ${isSelected ? 'text-[#2C3E2E]' : 'text-[#6B7C6E]'}`}>{bundle.label}</p>
                          <p className={`text-[10px] font-bold uppercase tracking-widest ${isSelected ? 'text-[#4A7C59]' : 'text-[#9BAD9B]'}`}>
                            {bundle.quantity} {bUnit}
                          </p>
                          {isSelected && !isNaN(bBase) && bUnit !== baseUnit && (
                            <p className="text-[9px] text-[#4A7C59] font-bold mt-0.5">= {formatQty(bBase)} {baseUnit}</p>
                          )}
                          {isSelected && (
                            <div className="absolute top-0 right-0 w-6 h-6 bg-[#4A7C59] text-white flex items-center justify-center rounded-bl-xl animate-in slide-in-from-top-right">
                              <CheckCircle size={10} />
                            </div>
                          )}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => { setSelectionMode('custom'); setBundleLabel(undefined); }}
                      className={`p-4 rounded-2xl border-2 transition-all text-left relative overflow-hidden group ${
                        isCustomQty
                          ? 'border-[#4A7C59] bg-[#F0F7F0] shadow-md'
                          : 'border-[#E8EDE8] bg-white hover:border-[#4A7C59]/30'
                      }`}
                    >
                      <p className={`font-black text-sm ${isCustomQty ? 'text-[#2C3E2E]' : 'text-[#6B7C6E]'}`}>Custom</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${isCustomQty ? 'text-[#4A7C59]' : 'text-[#9BAD9B]'}`}>Manual entry</p>
                    </button>
                  </div>
                )}

                {(isCustomQty || !product.bundles || product.bundles.length === 0) && (
                  <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border-2 border-[#F0F7F0] w-full animate-in slide-in-from-top-2 duration-300">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#F8FBF8] text-[#4A7C59] hover:bg-[#4A7C59] hover:text-white transition-all disabled:opacity-20 shrink-0"
                    >
                      <Minus size={18} />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={quantityInput}
                      min={1}
                      max={maxStock}
                      onChange={e => handleQuantityInput(e.target.value)}
                      onBlur={handleQuantityBlur}
                      aria-label="Quantity"
                      className="flex-1 text-center text-[#2C3E2E] text-2xl font-black bg-transparent outline-none border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <select
                      value={selectedUnit}
                      onChange={e => { setSelectedUnit(e.target.value); setQtyError(null); }}
                      className="w-28 px-3 py-2 rounded-xl border-2 border-[#E8EDE8] bg-white text-sm font-black text-[#2C3E2E] outline-none focus:border-[#4A7C59]"
                    >
                      {compatibleUnits.map(u => (
                        <option key={u} value={u}>{getUnitDisplay(u)}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={(() => { const v = convert(quantity + 1, selectedUnit, baseUnit); return isNaN(v) ? quantity >= maxStock : v > maxStock; })()}
                      aria-label="Increase quantity"
                      className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#F8FBF8] text-[#4A7C59] hover:bg-[#4A7C59] hover:text-white transition-all disabled:opacity-20 shrink-0"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                )}
                {qtyError && (
                  <p className="text-red-500 text-[10px] font-black uppercase tracking-wider mt-2">⚠ {qtyError}</p>
                )}
                {!qtyError && effectiveQty > 0 && displayStock > 0 && effectiveQty > displayStock * 0.7 && (
                  <p className="text-[#E8C547] text-[10px] font-black uppercase tracking-wider mt-2">
                    Only {formatQty(Math.max(0, displayStock - effectiveQty))} {selectedUnit} left after this
                  </p>
                )}
              </div>

              <div>
                <p className="text-[#2C3E2E] text-sm font-black uppercase tracking-wider mb-4">Payment Method</p>
                <div className="grid grid-cols-2 gap-4">
                  {(['gcash', 'cod'] as const).map(method => (
                    <button key={method} onClick={() => setPaymentMethod(method)} className={`p-5 rounded-2xl border-2 transition-all text-left relative overflow-hidden group ${paymentMethod === method ? 'border-[#4A7C59] bg-[#F0F7F0] shadow-md' : 'border-[#F0F7F0] hover:border-[#4A7C59]/30 bg-white'}`}>
                      <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center transition-all ${paymentMethod === method ? 'bg-[#4A7C59] text-white translate-x-0 translate-y-0' : 'translate-x-full -translate-y-full'}`}>
                        <CheckCircle size={14} />
                      </div>
                      <p className="text-[#2C3E2E] font-black text-sm mb-1">{method === 'gcash' ? 'GCash' : 'Cash on Delivery'}</p>
                      <p className="text-[#6B7C6E] text-[10px] font-bold uppercase tracking-widest">{method === 'gcash' ? 'Fast & Secure' : 'Pay at Door'}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[#2C3E2E] text-sm font-black uppercase tracking-wider mb-4">Delivery Address</p>
                {savedAddresses.length > 0 ? (
                  <select value={selectedAddressId} onChange={(e) => setSelectedAddressId(e.target.value)} className="w-full p-4 bg-white border-2 border-[#F0F7F0] rounded-2xl text-[#2C3E2E] font-bold focus:border-[#4A7C59] outline-none transition-all shadow-sm">
                    {savedAddresses.map(addr => (
                      <option key={addr.id} value={addr.id}>{addr.full_address}</option>
                    ))}
                  </select>
                ) : (
                  <div className="p-5 bg-red-50 border-2 border-red-100 rounded-2xl flex items-center gap-3">
                    <MapPin className="text-red-500" size={20} />
                    <p className="text-red-700 text-sm font-bold">Please add a shipping address in your profile to checkout.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t-2 border-[#F0F7F0]">
            <div className="flex items-center justify-between mb-8">
              <p className="text-[#6B7C6E] font-black uppercase tracking-widest text-xs">Final Amount</p>
              <p className="text-[#4A7C59] text-4xl font-black tracking-tighter">₱{totalPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
            </div>

            <div className="flex gap-4">
              <button onClick={handleAddToCart} disabled={isSubmitting || maxStock === 0} className="flex-1 py-5 bg-white border-4 border-[#4A7C59] text-[#4A7C59] rounded-2xl hover:bg-[#F0F7F0] transition-all font-black text-sm flex items-center justify-center gap-3">
                {cartAdded ? <CheckCircle size={24} className="animate-bounce" /> : <ShoppingCart size={24} />}
                {cartAdded ? 'Added!' : 'Add to Cart'}
              </button>
              <button onClick={handleBuyNow} disabled={isSubmitting || maxStock === 0 || !selectedAddressId} className="flex-2 py-5 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#7FB069] hover:shadow-2xl hover:shadow-[#4A7C59]/30 transition-all font-black text-sm flex items-center justify-center gap-3 disabled:opacity-50">
                {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : <Zap size={24} />}
                {isSubmitting ? 'Processing...' : 'Buy Now'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 bg-white rounded-3xl border-2 border-[#F0F7F0] p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-[#2C3E2E] text-lg font-black">Reviews</h3>
            <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest">{reviews.length} total reviews</p>
          </div>
          <div className="flex items-center gap-3">
            {averageRating !== '—' && renderStars(Math.round(parseFloat(averageRating)))}
            <span className="text-[#2C3E2E] text-sm font-black">{averageRating}</span>
          </div>
        </div>

        {reviewsLoading && (
          <div className="flex items-center justify-center py-10 text-[#9BAD9B]">
            <Loader2 size={18} className="animate-spin mr-2" /> Loading reviews...
          </div>
        )}

        {!reviewsLoading && reviews.length === 0 && (
          <div className="text-center py-10 text-[#9BAD9B] text-sm font-bold">No reviews yet.</div>
        )}

        {!reviewsLoading && reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review.id} className="p-5 rounded-2xl border border-[#E8EDE8] bg-[#FAFCFA]">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={review.buyer?.profile_picture} alt={review.buyer?.name || 'Buyer'} />
                      <AvatarFallback className="bg-[#E8EDE8] text-[#6B7C6E] text-xs font-black">
                        {getInitials(review.buyer?.name || 'Buyer')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-[#2C3E2E] text-sm font-black">{review.buyer?.name || 'Verified Buyer'}</p>
                      <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-widest">
                        {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  {renderStars(review.rating)}
                </div>
                {review.comment && (
                  <p className="text-[#6B7C6E] text-sm font-medium leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showBuyConfirm && (
        <BuyNowConfirmModal
          onClose={() => setShowBuyConfirm(false)}
          onConfirm={handleConfirmPurchaseClick}
          product={product}
          quantity={quantity}
          paymentMethod={paymentMethod}
          deliveryAddress={savedAddresses.find(a => a.id === selectedAddressId)?.full_address || ''}
          totalAmount={totalPrice}
        />
      )}

      {showGCashModal && (
        <GCashPaymentModal
          sellers={[gcashSeller]}
          totalAmount={totalPrice}
          onConfirm={executePurchase}
          onCancel={() => setShowGCashModal(false)}
          isSubmitting={isSubmitting}
        />
      )}
      {showInquiry && (
          <QuantityInquiryModal
            productId={product.id}
            sellerId={product.seller_id}
            productName={product.name}
            productImage={product.image}
            productPrice={product.price}
            defaultQty={quantity}
            maxStock={maxStock}
            bundles={product.bundles}
            defaultUnit={selectedUnit}
            onClose={() => setShowInquiry(false)}
          />
        )}
    </div>
  );
}
