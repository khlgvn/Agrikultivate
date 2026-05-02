import { useState, useEffect, useRef } from 'react';
import { X, Heart, MapPin, User, ShoppingCart, Zap, Minus, Plus, Star, Package, Shield, TrendingUp, MessageCircle, Loader2, CheckCircle } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';
import { BuyNowConfirmModal } from './BuyNowConfirmModal';
import { useProducts } from '../context/ProductContext';
import { supabase } from '../utils/supabase';

interface Product {
  id: string;
  seller_id?: string;
  name: string;
  seller: string;
  location: string;
  price: number;
  category: string;
  image: string;
  description?: string;
  stock?: number;
  available_stock?: number;
  rating?: number;
  soldCount?: number;
}

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
  onPurchase: (purchaseDetails: any) => void;
  isLoggedIn: boolean;
  onLoginPrompt: () => void;
  savedAddresses?: Array<{ id: string; fullAddress: string; isDefault: boolean }>;
  isPro?: boolean;
  onChatSeller?: (sellerId?: string) => void;
}

export function ProductDetailsModal({
  product,
  onClose,
  onPurchase,
  isLoggedIn,
  onLoginPrompt,
  savedAddresses = [],
  isPro = false,
  onChatSeller
}: ProductDetailsModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'meetup'>('gcash');
  const [selectedAddress, setSelectedAddress] = useState(
    savedAddresses.find(addr => addr.isDefault)?.id || savedAddresses[0]?.id || ''
  );
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showBuyConfirm, setShowBuyConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [sellerProfile, setSellerProfile] = useState<{ name: string; avatar?: string } | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { purchase, addToCart } = useProducts();

  const maxStock = product.available_stock ?? product.stock ?? 50;
  const rating = product.rating || 4.8;
  const soldCount = product.soldCount || 234;
  const totalPrice = product.price * quantity;
  const productImages = [product.image, product.image, product.image];
  const sellerDisplayName = sellerProfile?.name || product.seller;

  // Trap focus inside modal on mount
  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!product.seller_id) return;
    let isMounted = true;

    const loadSeller = async () => {
      const { data, error } = await supabase
        .from('users')
        .select('name, profile_picture')
        .eq('id', product.seller_id)
        .single();

      if (!isMounted || error || !data) return;
      setSellerProfile({
        name: data.name,
        avatar: data.profile_picture || undefined
      });
    };

    loadSeller();
    return () => { isMounted = false; };
  }, [product.seller_id]);

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= maxStock) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (!isLoggedIn) { onLoginPrompt(); return; }

    addToCart(product, quantity);
    setCartAdded(true);

    // Reset animation after it completes
    setTimeout(() => setCartAdded(false), 1400);
    setTimeout(() => onClose(), 900);
  };

  const handleBuyNow = () => {
    if (!isLoggedIn) { onLoginPrompt(); return; }
    if (paymentMethod === 'gcash' && !selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }
    setShowBuyConfirm(true);
  };

  const handleConfirmPurchase = async () => {
    setIsSubmitting(true);
    setShowBuyConfirm(false);

    const deliveryAddress =
      paymentMethod === 'gcash'
        ? savedAddresses.find(addr => addr.id === selectedAddress)?.fullAddress || selectedAddress
        : 'Meet Up at Campus';

    try {
      const result = await purchase({ product, quantity, paymentMethod, deliveryAddress });
      if (result) {
        onPurchase({
          product,
          quantity,
          paymentMethod,
          deliveryAddress,
          totalAmount: result.total,
          orderId: result.order_id,
        });
      }
    } catch {
      // error already toasted inside purchase()
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFavoriteToggle = () => {
    if (!isLoggedIn) { onLoginPrompt(); return; }
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
  };

  return (
    <div
      className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="pdm-title"
    >
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col modal-enter">

        {/* ── Header ── */}
        <div className="bg-gradient-to-r from-[#2C3E2E] to-[#4A7C59] px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
              <Package size={16} className="text-white" />
            </div>
            <div>
              <h2 id="pdm-title" className="text-white font-semibold text-[15px] leading-tight">
                Product Details
              </h2>
              <p className="text-white/60 text-xs">Review before purchasing</p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close product details"
            className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            <X size={17} className="text-white" />
          </button>
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 p-5 md:p-8">

            {/* ─ Left Column: Images + Seller ─ */}
            <div className="flex flex-col">
              {/* Main Image with skeleton */}
              <div className="relative rounded-2xl overflow-hidden bg-[#F0F5F0] mb-4 h-[300px] md:h-[400px] shrink-0">
                {!imgLoaded && <div className="absolute inset-0 skeleton" />}
                <ImageWithFallback
                  src={productImages[activeImageIndex]}
                  alt={product.name}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                  onLoad={() => setImgLoaded(true)}
                />
                {/* Favorite button */}
                <button
                  onClick={handleFavoriteToggle}
                  aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                  aria-pressed={isFavorited}
                  className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4A7C59] ${
                    isFavorited
                      ? 'bg-[#4A7C59] text-white scale-105'
                      : 'bg-white text-[#9BAD9B] hover:scale-110 hover:text-[#4A7C59]'
                  }`}
                >
                  <Heart size={18} fill={isFavorited ? 'currentColor' : 'none'} />
                </button>
                {/* Category badge */}
                <div className="absolute bottom-4 left-4">
                  <span className="px-3.5 py-1.5 bg-white/95 backdrop-blur-sm rounded-full text-[10px] font-bold text-[#4A7C59] shadow-sm uppercase tracking-wider">
                    {product.category}
                  </span>
                </div>
              </div>

              {/* Thumbnail strip */}
              <div className="grid grid-cols-3 gap-3">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setActiveImageIndex(idx); setImgLoaded(false); }}
                    aria-label={`View image ${idx + 1}`}
                    className={`rounded-xl overflow-hidden h-20 md:h-24 border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/50 ${
                      activeImageIndex === idx
                        ? 'border-[#4A7C59] ring-2 ring-[#4A7C59]/20 scale-[1.02]'
                        : 'border-[#D4E8D4] hover:border-[#7FB069]'
                    }`}
                  >
                    <ImageWithFallback src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Seller Info card */}
              <div className="mt-5 p-5 bg-[#F5F1E8] rounded-2xl border border-[#4A7C59]/10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-full flex items-center justify-center text-white shadow-sm">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-[#2C3E2E] font-semibold text-sm">{sellerDisplayName}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star size={12} className="text-[#E8C547] fill-[#E8C547]" />
                        <span className="text-[#6B7C6E] text-xs">{rating} rating</span>
                      </div>
                    </div>
                  </div>
                  <button className="px-3.5 py-1.5 border-2 border-[#4A7C59] text-[#4A7C59] rounded-lg text-xs font-semibold hover:bg-[#4A7C59] hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40">
                    View Shop
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[#6B7C6E] text-sm mb-4">
                  <MapPin size={14} className="text-[#9BAD9B]" />
                  <span>{product.location}</span>
                </div>

                {/* Chat with Seller */}
                <button
                  onClick={() => {
                    if (!isLoggedIn) { onLoginPrompt(); return; }
                    onChatSeller?.(product.seller_id);
                  }}
                  className="w-full px-4 py-3 bg-white border-2 border-[#4A7C59] text-[#4A7C59] rounded-xl hover:bg-[#4A7C59] hover:text-white transition-all duration-200 flex items-center justify-center gap-2 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40 group"
                >
                  <MessageCircle size={16} className="transition-transform group-hover:scale-110" />
                  Chat with Seller
                </button>
              </div>
            </div>

            {/* ─ Right Column: Details + Purchase ─ */}
            <div className="flex flex-col">
              <div className="flex-1">
                {/* Title + stats */}
                <h1 className="text-[#2C3E2E] text-2xl font-extrabold leading-tight mb-3">
                  {product.name}
                </h1>
                <div className="flex items-center gap-4 mb-5">
                  <div className="flex items-center gap-1">
                    <Star size={15} className="text-[#E8C547] fill-[#E8C547]" />
                    <span className="text-[#2C3E2E] font-semibold text-sm">{rating}</span>
                    <span className="text-[#9BAD9B] text-xs ml-0.5">(128 reviews)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#6B7C6E] text-sm">
                    <TrendingUp size={14} />
                    <span>{soldCount} sold</span>
                  </div>
                </div>

                {/* Price block */}
                <div className="mb-6 p-4 bg-[#F0F7F0] rounded-2xl border border-[#4A7C59]/15">
                  <p className="text-[#6B7C6E] text-xs font-semibold uppercase tracking-wider mb-1">Unit Price</p>
                  <p className="text-[#4A7C59] text-3xl font-black tracking-tight">
                    ₱{product.price.toFixed(2)}
                  </p>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <p className="text-[#2C3E2E] font-semibold text-sm mb-2">Description</p>
                  <p className="text-[#6B7C6E] text-sm leading-relaxed">
                    {product.description || 'Fresh, high-quality product sourced directly from trusted local farmers in the community. Grown with care for your health and the environment.'}
                  </p>
                </div>

                {/* Feature chips */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="flex items-center gap-3 p-3 bg-[#F0F7F0] rounded-xl border border-[#4A7C59]/10">
                    <div className="w-9 h-9 bg-[#4A7C59]/10 rounded-lg flex items-center justify-center shrink-0">
                      <Package size={16} className="text-[#4A7C59]" />
                    </div>
                    <div>
                      <p className="text-[#2C3E2E] text-xs font-semibold">
                        {maxStock > 0 ? 'In Stock' : 'Out of Stock'}
                      </p>
                      <p className="text-[#9BAD9B] text-[11px]">{maxStock} available</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-[#F0F7F0] rounded-xl border border-[#4A7C59]/10">
                    <div className="w-9 h-9 bg-[#4A7C59]/10 rounded-lg flex items-center justify-center shrink-0">
                      <Shield size={16} className="text-[#4A7C59]" />
                    </div>
                    <div>
                      <p className="text-[#2C3E2E] text-xs font-semibold">Verified</p>
                      <p className="text-[#9BAD9B] text-[11px]">Trusted seller</p>
                    </div>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="mb-6">
                  <p className="text-[#2C3E2E] text-sm font-semibold mb-3">Quantity</p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 border-2 border-[#D4E8D4] rounded-xl flex items-center justify-center hover:border-[#4A7C59] hover:bg-[#F0F7F0] disabled:opacity-40 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30"
                    >
                      <Minus size={16} className="text-[#4A7C59]" />
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val) && val >= 1 && val <= maxStock) setQuantity(val);
                      }}
                      aria-label="Quantity"
                      className="w-20 px-3 py-2 border-2 border-[#D4E8D4] rounded-xl text-center text-[#2C3E2E] font-bold focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30 focus:border-[#4A7C59] transition-all"
                    />
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= maxStock}
                      aria-label="Increase quantity"
                      className="w-10 h-10 border-2 border-[#D4E8D4] rounded-xl flex items-center justify-center hover:border-[#4A7C59] hover:bg-[#F0F7F0] disabled:opacity-40 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30"
                    >
                      <Plus size={16} className="text-[#4A7C59]" />
                    </button>
                    <span className="text-[#9BAD9B] text-xs ml-1">{maxStock} max</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <p className="text-[#2C3E2E] text-sm font-semibold mb-3">Payment Method</p>
                  <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
                    {(['gcash', 'meetup'] as const).map(method => (
                      <button
                        key={method}
                        role="radio"
                        aria-checked={paymentMethod === method}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-4 border-2 rounded-xl text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30 ${
                          paymentMethod === method
                            ? 'border-[#4A7C59] bg-[#F0F7F0] shadow-sm'
                            : 'border-[#D4E8D4] hover:border-[#7FB069]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[#2C3E2E] text-sm font-semibold">
                            {method === 'gcash' ? 'GCash' : 'Meet Up'}
                          </span>
                          <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center transition-all ${
                            paymentMethod === method ? 'border-[#4A7C59] bg-[#4A7C59]' : 'border-[#D4E8D4]'
                          }`}>
                            {paymentMethod === method && <div className="w-2 h-2 bg-white rounded-full" />}
                          </div>
                        </div>
                        <p className="text-[#9BAD9B] text-xs">
                          {method === 'gcash' ? 'Online payment with delivery' : 'Cash on pickup at campus'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Delivery Address — only for GCash */}
                {paymentMethod === 'gcash' && (
                  <div className="mb-6">
                    <p className="text-[#2C3E2E] text-sm font-semibold mb-3">Delivery Address</p>
                    {savedAddresses.length > 0 ? (
                      <select
                        value={selectedAddress}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                        aria-label="Select delivery address"
                        className="w-full px-4 py-3 border-2 border-[#D4E8D4] rounded-xl text-[#2C3E2E] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30 focus:border-[#4A7C59] transition-all"
                      >
                        {savedAddresses.map(addr => (
                          <option key={addr.id} value={addr.id}>
                            {addr.fullAddress}{addr.isDefault ? ' (Default)' : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="p-4 bg-[#FFF9E6] border border-[#F4E094] rounded-xl">
                        <p className="text-[#6B7C6E] text-sm">
                          No saved addresses. Please add one in your profile settings.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'meetup' && (
                  <div className="mb-6 p-4 bg-[#F0F7F0] border border-[#4A7C59]/15 rounded-xl">
                    <p className="text-[#4A7C59] text-sm font-semibold mb-1 flex items-center gap-1.5">
                      <MapPin size={13} /> Meet Up Location
                    </p>
                    <p className="text-[#2C3E2E] text-sm">{product.location}</p>
                    <p className="text-[#9BAD9B] text-xs mt-2">
                      Seller will coordinate meet-up details after order confirmation.
                    </p>
                  </div>
                )}
              </div>

              {/* ─ Action Strip ─ */}
              <div className="border-t border-[#E8EDE8] pt-5 mt-4">
                {/* Total */}
                <div className="flex items-center justify-between mb-4 px-4 py-3 bg-[#F5F1E8] rounded-xl border border-[#4A7C59]/10">
                  <span className="text-[#6B7C6E] text-sm font-medium">Total Amount</span>
                  <span className="text-[#4A7C59] text-xl font-black tracking-tight">
                    ₱{totalPrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex gap-3">
                  {/* Add to Cart */}
                  <button
                    onClick={handleAddToCart}
                    disabled={isSubmitting || maxStock === 0}
                    aria-label="Add to cart"
                    className="flex-1 px-5 py-3.5 bg-white border-2 border-[#4A7C59] text-[#4A7C59] rounded-xl hover:bg-[#F0F7F0] transition-all duration-200 flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30"
                  >
                    {cartAdded
                      ? <CheckCircle size={18} className="cart-success text-[#4A7C59]" />
                      : <ShoppingCart size={18} />
                    }
                    {cartAdded ? 'Added!' : 'Add to Cart'}
                  </button>

                  {/* Buy Now */}
                  <button
                    onClick={handleBuyNow}
                    disabled={isSubmitting || maxStock === 0}
                    aria-label="Buy now"
                    className="flex-1 px-5 py-3.5 bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white rounded-xl hover:shadow-lg hover:shadow-[#4A7C59]/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed disabled:-translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40"
                  >
                    {isSubmitting
                      ? <Loader2 size={18} className="animate-spin" />
                      : <Zap size={18} />
                    }
                    {isSubmitting ? 'Placing Order…' : maxStock === 0 ? 'Out of Stock' : 'Buy Now'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nested confirmation modal */}
      {showBuyConfirm && (
        <BuyNowConfirmModal
          onClose={() => setShowBuyConfirm(false)}
          onConfirm={handleConfirmPurchase}
          product={product}
          quantity={quantity}
          paymentMethod={paymentMethod}
          deliveryAddress={paymentMethod === 'gcash' ? selectedAddress : 'Meet Up at Campus'}
          totalAmount={totalPrice}
        />
      )}
    </div>
  );
}