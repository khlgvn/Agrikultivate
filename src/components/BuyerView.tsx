import { useState } from 'react';
import { Home, ShoppingBag, Heart, Search as SearchIcon, User, LogIn, LogOut, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { BuyerProfilePage } from './BuyerProfilePage';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { ProductDetailsModal } from './ProductDetailsModal';
import { PurchaseConfirmationModal } from './PurchaseConfirmationModal';
import exampleImage from 'figma:asset/601c66ac81aafdd92c39f543d289256a9cf1b9f7.png';
import defaultAvatar from 'figma:asset/57d22bae65f00843a07dd49ecc9666ad3683ad27.png';

interface BuyerViewProps {
  products: any[];
  onLoginPrompt: () => void;
  isLoggedIn: boolean;
  userEmail?: string;
  onSellerSignup?: () => void;
  onLogout?: () => void;
  profilePicture?: string;
  onProfilePictureChange?: (picture: string) => void;
  fullName?: string;
  onFullNameChange?: (name: string) => void;
}

export function BuyerView({ products, onLoginPrompt, isLoggedIn, userEmail, onSellerSignup, onLogout, profilePicture, onProfilePictureChange, fullName, onFullNameChange }: BuyerViewProps) {
  const [activePage, setActivePage] = useState('marketplace');
  const [activeTab, setActiveTab] = useState('all');
  const [showProfilePage, setShowProfilePage] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [purchaseDetails, setPurchaseDetails] = useState<any>(null);
  const [showBuyerTip, setShowBuyerTip] = useState(true);

  // Mock saved addresses (in real app, fetch from user profile)
  const savedAddresses = [
    { id: '1', fullAddress: 'MSU-IIT Campus, Tibanga, Iligan City', isDefault: true },
    { id: '2', fullAddress: 'Engineering Building, Room 204, MSU-IIT', isDefault: false }
  ];

  const handleSearchClick = () => {
    if (!isLoggedIn) {
      onLoginPrompt();
    }
  };

  const handleFavoriteClick = () => {
    if (!isLoggedIn) {
      onLoginPrompt();
    }
  };

  // Filter products based on active category
  const filteredProducts = activeTab === 'all' 
    ? products 
    : activeTab === 'propicks'
    ? products.filter((_, index) => index % 2 === 0) // Pro picks: every other product as "recommended"
    : products.filter(product => product.category.toLowerCase() === activeTab.toLowerCase());

  // If showing profile page, render it instead of the main buyer view
  if (showProfilePage && isLoggedIn && userEmail) {
    return (
      <BuyerProfilePage 
        userEmail={userEmail} 
        onClose={() => setShowProfilePage(false)}
        profilePicture={profilePicture}
        onProfilePictureChange={onProfilePictureChange}
        fullName={fullName}
        onFullNameChange={onFullNameChange}
      />
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Logout Confirm Modal */}
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => {
            setShowLogoutConfirm(false);
            onLogout && onLogout();
          }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* Left Sidebar - Agriculture themed */}
      <aside className="w-64 bg-gradient-to-b from-[#4A7C59] to-[#7FB069] p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-[#E8C547] rounded-lg flex items-center justify-center">
            <div className="grid grid-cols-2 gap-0.5">
              <div className="w-1.5 h-1.5 bg-[#4A7C59] rounded-sm"></div>
              <div className="w-1.5 h-1.5 bg-[#4A7C59] rounded-sm"></div>
              <div className="w-1.5 h-1.5 bg-[#4A7C59] rounded-sm"></div>
              <div className="w-1.5 h-1.5 bg-[#4A7C59] rounded-sm"></div>
            </div>
          </div>
          <span className="text-white">Agrikultivate</span>
        </div>

        <nav className="flex-1 space-y-2">
          <button 
            onClick={() => setActivePage('home')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activePage === 'home' ? 'bg-[#E8C547] text-[#2C3E2E]' : 'text-white hover:bg-[#7FB069]'
            }`}
          >
            <Home size={20} />
            <span>Home</span>
          </button>
          <button 
            onClick={() => setActivePage('marketplace')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activePage === 'marketplace' ? 'bg-[#E8C547] text-[#2C3E2E]' : 'text-white hover:bg-[#7FB069]'
            }`}
          >
            <ShoppingBag size={20} />
            <span>Browse Products</span>
          </button>
        </nav>

        {/* Login/Logout Section */}
        {!isLoggedIn ? (
          <button 
            onClick={onLoginPrompt}
            className="flex items-center gap-3 px-4 py-3 text-white hover:bg-[#7FB069] rounded-xl transition-all"
          >
            <LogIn size={20} />
            <span>Log In</span>
          </button>
        ) : (
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-3 px-4 py-3 text-white hover:bg-[#7FB069] rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span>Log Out</span>
          </button>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 bg-white">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-[#2C3E2E] mb-2">
              {isLoggedIn ? `Hello, ${fullName || userEmail?.split('@')[0]}!👋` : 'Welcome to Agrikultivate!👋'}
            </h1>
            <p className="text-[#6B7C6E]">Discover fresh produce from local farms and growers</p>
          </div>
          {isLoggedIn && (
            <div 
              className="flex items-center gap-3 bg-white border-2 border-[#4A7C59] rounded-xl px-4 py-3 shadow-sm cursor-pointer hover:shadow-md transition-all"
              onClick={() => setShowProfilePage(true)}
            >
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                <ImageWithFallback
                  src={profilePicture || defaultAvatar}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[#2C3E2E] text-sm">{fullName || userEmail?.split('@')[0]}</p>
                <p className="text-[#6B7C6E] text-xs">Buyer Account</p>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="flex gap-3 mb-8">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7C6E]" size={20} />
            <input
              type="text"
              placeholder={isLoggedIn ? "Search products or sellers" : "Sign in to use search"}
              className="w-full pl-12 pr-4 py-3 bg-white border-2 border-[#4A7C59] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7FB069] text-[#2C3E2E]"
              onClick={handleSearchClick}
              disabled={!isLoggedIn}
            />
          </div>
          <button 
            onClick={handleSearchClick}
            className="px-6 bg-[#E8C547] text-[#2C3E2E] rounded-xl hover:bg-[#F0D058] transition-colors flex items-center gap-2 border-2 border-[#4A7C59]"
          >
            <SearchIcon size={20} />
            Search
          </button>
        </div>

        {/* Content Based on Active Page */}
        {activePage === 'home' && (
          <div>
            {/* Featured Section - Agriculture themed */}
            <div className="bg-gradient-to-r from-[#4A7C59] to-[#7FB069] rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#E8C547] opacity-10 rounded-full -mr-32 -mt-32"></div>
              <div className="relative z-10">
                <h2 className="text-2xl mb-2">Discover Fresh Agriculture 🌾</h2>
                <p className="mb-6 text-white text-opacity-90">Find organic products from local farms</p>
                <button 
                  onClick={() => setActivePage('marketplace')}
                  className="px-6 py-3 bg-[#E8C547] text-[#2C3E2E] rounded-xl hover:bg-[#F0D058] transition-all"
                >
                  Start Shopping
                </button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-white border-2 border-[#4A7C59] rounded-xl p-6 text-center hover:shadow-lg transition-all">
                <div className="text-3xl mb-2">🌱</div>
                <p className="text-2xl text-[#2C3E2E] mb-1">{products.length}+</p>
                <p className="text-[#6B7C6E] text-sm">Fresh Products</p>
              </div>
              <div className="bg-white border-2 border-[#4A7C59] rounded-xl p-6 text-center hover:shadow-lg transition-all">
                <div className="text-3xl mb-2">👨‍🌾</div>
                <p className="text-2xl text-[#2C3E2E] mb-1">50+</p>
                <p className="text-[#6B7C6E] text-sm">Local Farmers</p>
              </div>
            </div>

            {/* Featured Products Preview */}
            <h2 className="text-[#2C3E2E] mb-4">Featured Products ✨</h2>
            <div className="grid grid-cols-4 gap-6">
              {products.slice(0, 4).map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onFavorite={handleFavoriteClick} 
                  onClick={() => setSelectedProduct(product)}
                  isLoggedIn={isLoggedIn} 
                />
              ))}
            </div>
          </div>
        )}

        {activePage === 'marketplace' && (
          <div>
            {/* Buyer Tutorial Tip */}
            {showBuyerTip && (
              <div className="mb-6 bg-gradient-to-r from-[#E8C547] to-[#F0D058] border-2 border-[#4A7C59] rounded-2xl p-6 relative overflow-hidden animate-pulse">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowBuyerTip(false);
                  }}
                  className="absolute top-4 right-4 w-10 h-10 bg-[#4A7C59] text-white rounded-full flex items-center justify-center hover:bg-[#7FB069] hover:scale-110 transition-all z-10 shadow-lg"
                  aria-label="Close tip"
                >
                  <X size={20} className="stroke-[3]" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-[#4A7C59] rounded-2xl flex items-center justify-center flex-shrink-0">
                    <span className="text-4xl">🛒</span>
                  </div>
                  <div className="flex-1 pr-12">
                    <h3 className="text-[#4A7C59] mb-1">💡 How to Purchase Products</h3>
                    <p className="text-[#2C3E2E] text-sm opacity-80">
                      <strong>Click on any product card</strong> to view full details, select quantity, choose payment method (GCash or Meet Up), and complete your purchase!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Filter Pills */}
            <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
              <button 
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-full flex-shrink-0 transition-colors border-2 ${
                  activeTab === 'all' ? 'bg-[#E8C547] text-[#2C3E2E] border-[#4A7C59]' : 'bg-white text-[#2C3E2E] border-[#4A7C59] hover:bg-[#F5F1E8]'
                }`}
              >
                All Items
              </button>
              <button 
                onClick={() => setActiveTab('vegetables')}
                className={`px-4 py-2 rounded-full flex-shrink-0 transition-colors border-2 ${
                  activeTab === 'vegetables' ? 'bg-[#E8C547] text-[#2C3E2E] border-[#4A7C59]' : 'bg-white text-[#2C3E2E] border-[#4A7C59] hover:bg-[#F5F1E8]'
                }`}
              >
                Vegetables
              </button>
              <button 
                onClick={() => setActiveTab('fruits')}
                className={`px-4 py-2 rounded-full flex-shrink-0 transition-colors border-2 ${
                  activeTab === 'fruits' ? 'bg-[#E8C547] text-[#2C3E2E] border-[#4A7C59]' : 'bg-white text-[#2C3E2E] border-[#4A7C59] hover:bg-[#F5F1E8]'
                }`}
              >
                Fruits
              </button>
              <button 
                onClick={() => setActiveTab('dairy & eggs')}
                className={`px-4 py-2 rounded-full flex-shrink-0 transition-colors border-2 ${
                  activeTab === 'dairy & eggs' ? 'bg-[#E8C547] text-[#2C3E2E] border-[#4A7C59]' : 'bg-white text-[#2C3E2E] border-[#4A7C59] hover:bg-[#F5F1E8]'
                }`}
              >
                Dairy & Eggs
              </button>
              <button 
                onClick={() => setActiveTab('pantry')}
                className={`px-4 py-2 rounded-full flex-shrink-0 transition-colors border-2 ${
                  activeTab === 'pantry' ? 'bg-[#E8C547] text-[#2C3E2E] border-[#4A7C59]' : 'bg-white text-[#2C3E2E] border-[#4A7C59] hover:bg-[#F5F1E8]'
                }`}
              >
                Pantry
              </button>
            </div>

            <div className="grid grid-cols-4 gap-6">
              {filteredProducts.map((product, index) => (
                <ProductCard 
                  key={`${product.id}-${index}`} 
                  product={product} 
                  onFavorite={handleFavoriteClick} 
                  onClick={() => setSelectedProduct(product)}
                  isLoggedIn={isLoggedIn} 
                />
              ))}
            </div>
          </div>
        )}

        {activePage === 'favorites' && isLoggedIn && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">❤️</div>
            <h2 className="text-[#2C3E2E] mb-2">Your Favorites</h2>
            <p className="text-[#6B7C6E]">Save products you love here</p>
          </div>
        )}
      </main>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onPurchase={(details) => {
            setPurchaseDetails(details);
            setSelectedProduct(null);
          }}
          isLoggedIn={isLoggedIn}
          onLoginPrompt={onLoginPrompt}
          savedAddresses={savedAddresses}
          isPro={false}
        />
      )}

      {/* Purchase Confirmation Modal */}
      {purchaseDetails && (
        <PurchaseConfirmationModal
          purchaseDetails={purchaseDetails}
          onClose={() => setPurchaseDetails(null)}
        />
      )}
    </div>
  );
}

function ProductCard({ product, onFavorite, onClick, isLoggedIn }: any) {
  return (
    <div onClick={onClick} className="bg-white border-2 border-[#4A7C59] rounded-2xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group">
      <div className="relative h-56 bg-gradient-to-br from-[#A8D5BA] to-[#7FB069] overflow-hidden">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onFavorite();
          }}
          className="absolute top-3 right-3 w-10 h-10 bg-white border-2 border-[#4A7C59] rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-md"
        >
          <Heart size={18} className="text-[#4A7C59]" />
        </button>
        {!isLoggedIn && (
          <div className="absolute top-3 left-3">
            <span className="px-3 py-1 bg-[#E8C547] text-[#2C3E2E] rounded-full text-xs border border-[#4A7C59]">
              Sign in to save
            </span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-[#2C3E2E] mb-2 truncate">{product.name}</h3>
        <p className="text-[#6B7C6E] text-sm mb-1 truncate">{product.seller}</p>
        <p className="text-gray-500 text-xs mb-3 truncate">{product.location}</p>
        <div className="flex items-center justify-between">
          <p className="text-[#4A7C59]">₱{product.price}</p>
          <span className="px-3 py-1 bg-[#E8C547] text-[#2C3E2E] rounded-full text-xs border border-[#4A7C59]">
            {product.category}
          </span>
        </div>
      </div>
    </div>
  );
}