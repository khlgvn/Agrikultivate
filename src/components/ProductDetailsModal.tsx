import { useState } from 'react';
import { X, Heart, MapPin, User, ShoppingCart, Zap, Minus, Plus, Star, Package, Shield, TrendingUp, MessageCircle } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';
import { BuyNowConfirmModal } from './BuyNowConfirmModal';

interface Product {
  id: number;
  name: string;
  seller: string;
  location: string;
  price: number;
  category: string;
  image: string;
  description?: string;
  stock?: number;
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
}

export function ProductDetailsModal({ 
  product, 
  onClose, 
  onPurchase, 
  isLoggedIn, 
  onLoginPrompt,
  savedAddresses = [],
  isPro = false
}: ProductDetailsModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'meetup'>('gcash');
  const [selectedAddress, setSelectedAddress] = useState(
    savedAddresses.find(addr => addr.isDefault)?.id || savedAddresses[0]?.id || ''
  );
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showBuyConfirm, setShowBuyConfirm] = useState(false);

  const maxStock = product.stock || 50;
  const rating = product.rating || 4.8;
  const soldCount = product.soldCount || 234;

  // Sample images (in real app, product would have multiple images)
  const productImages = [product.image, product.image, product.image];

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= maxStock) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      onLoginPrompt();
      return;
    }
    toast.success('Added to cart!', {
      description: `${quantity}x ${product.name}`
    });
    onClose();
  };

  const handleBuyNow = () => {
    if (!isLoggedIn) {
      onLoginPrompt();
      return;
    }

    if (paymentMethod === 'gcash' && !selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }

    // Show confirmation dialog
    setShowBuyConfirm(true);
  };

  const handleConfirmPurchase = () => {
    const purchaseDetails = {
      product,
      quantity,
      paymentMethod,
      deliveryAddress: paymentMethod === 'gcash' ? 
        savedAddresses.find(addr => addr.id === selectedAddress)?.fullAddress || selectedAddress : 
        'Meet Up at Campus',
      totalAmount: product.price * quantity
    };

    // Close confirmation dialog
    setShowBuyConfirm(false);

    // Call parent's purchase handler to show receipt
    onPurchase(purchaseDetails);
  };

  const handleFavoriteToggle = () => {
    if (!isLoggedIn) {
      onLoginPrompt();
      return;
    }
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
  };

  const totalPrice = product.price * quantity;

  return (
    <div className="fixed inset-0 bg-white bg-opacity-10 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#902020] to-[#902828] px-6 py-4 text-white flex items-center justify-between">
          <h2 className="text-white">Product Details</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-white rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={18} className="text-[#000000]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-8 p-8">
            {/* Left Column - Images */}
            <div>
              {/* Main Image */}
              <div className="relative rounded-2xl overflow-hidden bg-gray-100 mb-4 h-96">
                <ImageWithFallback
                  src={productImages[activeImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={handleFavoriteToggle}
                  className={`absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all ${
                    isFavorited 
                      ? 'bg-[#902020] text-white' 
                      : 'bg-white text-gray-600 hover:scale-110'
                  }`}
                >
                  <Heart size={20} fill={isFavorited ? 'currentColor' : 'none'} />
                </button>
                <div className="absolute bottom-4 left-4">
                  <span className="px-4 py-2 bg-white bg-opacity-95 text-[#F39C12] rounded-full">
                    {product.category}
                  </span>
                </div>
              </div>

              {/* Thumbnail Images */}
              <div className="grid grid-cols-3 gap-3">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`rounded-xl overflow-hidden h-24 border-2 transition-all ${
                      activeImageIndex === idx 
                        ? 'border-[#902020] ring-2 ring-[#902020] ring-opacity-30' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <ImageWithFallback
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Seller Info */}
              <div className="mt-6 p-5 bg-gray-50 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#902020] to-[#902828] rounded-full flex items-center justify-center text-white">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-gray-900">{product.seller}</p>
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-gray-600 text-sm">{rating} rating</span>
                      </div>
                    </div>
                  </div>
                  <button className="px-4 py-2 border border-[#902020] text-[#902020] rounded-lg hover:bg-[#902020] hover:text-white transition-colors text-sm">
                    View Shop
                  </button>
                </div>
                <div className="flex items-center gap-2 text-gray-600 text-sm mb-3">
                  <MapPin size={16} />
                  <span>{product.location}</span>
                </div>
                
                {/* Pro Chat Button */}
                {isPro ? (
                  <button 
                    onClick={() => toast.success('Chat feature coming soon! 💬')}
                    className="w-full px-4 py-3 bg-gradient-to-r from-[#F0D858] to-[#F0D058] text-[#902828] rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 border-2 border-[#902828] shadow-sm"
                  >
                    <MessageCircle size={18} />
                    <span>Chat with Seller ✨</span>
                  </button>
                ) : (
                  <div className="w-full px-4 py-3 bg-gray-100 text-gray-400 rounded-lg flex items-center justify-center gap-2 border-2 border-gray-200">
                    <MessageCircle size={18} />
                    <span>Upgrade to Pro to chat with seller</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Details */}
            <div className="flex flex-col">
              <div className="flex-1">
                {/* Product Title and Stats */}
                <h1 className="text-gray-900 mb-3">{product.name}</h1>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-gray-900">{rating}</span>
                    <span className="text-gray-500 text-sm">(128 reviews)</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <TrendingUp size={16} />
                    <span className="text-sm">{soldCount} sold</span>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-6 p-4 bg-green-50 rounded-xl">
                  <p className="text-[#2ECC71] text-sm mb-1">Price</p>
                  <p className="text-[#2ECC71]">₱{product.price.toFixed(2)}</p>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <p className="text-gray-700 mb-3">Description</p>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {product.description || 'High-quality product perfect for students. Made with premium materials and designed for everyday use on campus. This item has been carefully crafted to meet the needs of university life.'}
                  </p>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Package size={18} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-gray-900 text-sm">In Stock</p>
                      <p className="text-gray-600 text-xs">{maxStock} available</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Shield size={18} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-gray-900 text-sm">Verified</p>
                      <p className="text-gray-600 text-xs">Trusted seller</p>
                    </div>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="mb-6">
                  <p className="text-gray-700 mb-3">Quantity</p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Minus size={18} />
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (val >= 1 && val <= maxStock) setQuantity(val);
                      }}
                      className="w-20 px-4 py-2 border border-gray-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-[#902020]"
                    />
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= maxStock}
                      className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Plus size={18} />
                    </button>
                    <span className="text-gray-500 text-sm ml-2">{maxStock} available</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <p className="text-gray-700 mb-3">Payment Method</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPaymentMethod('gcash')}
                      className={`p-4 border-2 rounded-xl transition-all ${
                        paymentMethod === 'gcash'
                          ? 'border-[#902020] bg-[#902020] bg-opacity-5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-900">GCash</span>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === 'gcash' ? 'border-[#902020] bg-[#902020]' : 'border-gray-300'
                        }`}>
                          {paymentMethod === 'gcash' && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                      </div>
                      <p className="text-gray-500 text-xs text-left">Online payment with delivery</p>
                    </button>
                    <button
                      onClick={() => setPaymentMethod('meetup')}
                      className={`p-4 border-2 rounded-xl transition-all ${
                        paymentMethod === 'meetup'
                          ? 'border-[#902020] bg-[#902020] bg-opacity-5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-900">Meet Up</span>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === 'meetup' ? 'border-[#902020] bg-[#902020]' : 'border-gray-300'
                        }`}>
                          {paymentMethod === 'meetup' && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                      </div>
                      <p className="text-gray-500 text-xs text-left">Cash on delivery at campus</p>
                    </button>
                  </div>
                </div>

                {/* Delivery Address (only for GCash) */}
                {paymentMethod === 'gcash' && (
                  <div className="mb-6">
                    <p className="text-gray-700 mb-3">Delivery Address</p>
                    {savedAddresses.length > 0 ? (
                      <select
                        value={selectedAddress}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020]"
                      >
                        {savedAddresses.map((addr) => (
                          <option key={addr.id} value={addr.id}>
                            {addr.fullAddress} {addr.isDefault ? '(Default)' : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                        <p className="text-yellow-800 text-sm">No saved addresses. Please add one in your profile settings.</p>
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'meetup' && (
                  <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-blue-900 text-sm mb-1">📍 Meet Up Location</p>
                    <p className="text-blue-700 text-sm">{product.location}</p>
                    <p className="text-blue-600 text-xs mt-2">Seller will coordinate meet-up details after order confirmation.</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-gray-200 pt-6 mt-6">
                {/* Total */}
                <div className="flex items-center justify-between mb-4 p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-700">Total Amount</span>
                  <span className="text-[#2ECC71]">₱{totalPrice.toFixed(2)}</span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 px-6 py-4 bg-white border-2 border-[#902020] text-[#902020] rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 px-6 py-4 bg-gradient-to-r from-[#902020] to-[#902828] text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Zap size={20} />
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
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