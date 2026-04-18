import { useState } from 'react';
import { Home, ShoppingBag, MessageCircle, CreditCard, Settings, LogOut, Heart, Plus, Search as SearchIcon, Bell, User, Package } from 'lucide-react';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { DashboardView } from './components/DashboardView';
import { MarketplaceView } from './components/MarketplaceView';
import { TransactionsView } from './components/TransactionsView';
import { LoginPage } from './components/LoginPage';
import { BuyerView } from './components/BuyerView';
import { SignupPrompt } from './components/SignupPrompt';
import { SellerProfilePage } from './components/SellerProfilePage';
import { SellerProfileDetailPage } from './components/SellerProfileDetailPage';
import { MyListingsPage } from './components/MyListingsPage';
import { MyPurchasesPage } from './components/MyPurchasesPage';
import { ProPaymentPage } from './components/ProPaymentPage';
import { BuyerProModal } from './components/BuyerProModal';
import { MyProductListingsView } from './components/MyProductListingsView';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import { Toaster } from 'sonner@2.0.3';
import defaultAvatar from 'figma:asset/57d22bae65f00843a07dd49ecc9666ad3683ad27.png';

export default function App() {
  const [activeTab, setActiveTab] = useState('all');
  const [activePage, setActivePage] = useState('dashboard');
  const [userType, setUserType] = useState<'buyer' | 'seller' | 'guest'>('guest');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showLoginPage, setShowLoginPage] = useState(true);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [initialUserType, setInitialUserType] = useState<'buyer' | 'seller'>('buyer');
  const [showSellerProfileDetail, setShowSellerProfileDetail] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [buyerProfilePicture, setBuyerProfilePicture] = useState<string>(defaultAvatar);
  const [buyerFullName, setBuyerFullName] = useState<string>('buyer');
  const [showSellerProModal, setShowSellerProModal] = useState(false);
  const [showBuyerProModal, setShowBuyerProModal] = useState(false);
  const [showProPayment, setShowProPayment] = useState(false);
  const [isSellerPro, setIsSellerPro] = useState(false);
  const [isBuyerPro, setIsBuyerPro] = useState(false);
  const [showMyPurchases, setShowMyPurchases] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [purchases, setPurchases] = useState<Array<{
    id: string;
    product: {
      id: number;
      name: string;
      image: string;
      seller: string;
    };
    quantity: number;
    totalAmount: number;
    paymentMethod: 'gcash' | 'meetup';
    deliveryAddress: string;
    status: 'To Pay' | 'To Ship' | 'To Receive' | 'Completed' | 'Cancelled';
    orderDate: string;
    trackingNumber?: string;
  }>>([]);

  const [products, setProducts] = useState([
    {
      id: 1,
      name: 'Organic Mixed Vegetables',
      seller: 'Green Valley Farm',
      location: 'Local Farmers Market',
      price: 180,
      category: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1657288649124-b80bdee3c17e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwdmVnZXRhYmxlcyUyMGZyZXNofGVufDF8fHx8MTc2ODEwMzQxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 2,
      name: 'Fresh Fruit Basket',
      seller: 'Harvest Haven',
      location: 'Community Garden',
      price: 320,
      category: 'Fruits',
      image: 'https://images.unsplash.com/photo-1603403887668-a23fbcd4d8be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMGZydWl0cyUyMGJhc2tldHxlbnwxfHx8fDE3NjgwMjMxMjN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 3,
      name: 'Farm Fresh Eggs (12pcs)',
      seller: 'Sunrise Poultry',
      location: 'Local Farm',
      price: 120,
      category: 'Dairy & Eggs',
      image: 'https://images.unsplash.com/photo-1669669420238-7a4be2e3eac6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXJtJTIwZWdncyUyMG9yZ2FuaWN8ZW58MXx8fHwxNzY4MTM1OTA2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 4,
      name: 'Pure Honey (500ml)',
      seller: 'Mountain Bee Farm',
      location: 'Highland Area',
      price: 280,
      category: 'Pantry',
      image: 'https://images.unsplash.com/photo-1692797178143-659c48c34135?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob25leSUyMGphciUyMG5hdHVyYWx8ZW58MXx8fHwxNzY4MTI1ODE4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 5,
      name: 'Organic Rice (5kg)',
      seller: 'Rice Fields Cooperative',
      location: 'Valley Farm',
      price: 450,
      category: 'Grains',
      image: 'https://images.unsplash.com/photo-1743300290267-3ba7a8ce7095?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyaWNlJTIwZ3JhaW5zJTIwYWdyaWN1bHR1cmV8ZW58MXx8fHwxNzY4MDM4MjcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 6,
      name: 'Fresh Herbs Bundle',
      seller: 'Garden Greens',
      location: 'Urban Garden',
      price: 85,
      category: 'Herbs',
      image: 'https://images.unsplash.com/photo-1679061584104-534b7ec4afe6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZXJicyUyMHBsYW50cyUyMGZyZXNofGVufDF8fHx8MTc2ODEzNTkwOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 7,
      name: 'Organic Tomatoes (1kg)',
      seller: 'Sunny Side Farm',
      location: 'Greenhouse Valley',
      price: 95,
      category: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1700064165267-8fa68ef07167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b21hdG9lcyUyMGZyZXNoJTIwcHJvZHVjZXxlbnwxfHx8fDE3NjgwNjI3NjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 8,
      name: 'Fresh Lettuce',
      seller: 'Leafy Greens Co.',
      location: 'Hydroponic Farm',
      price: 60,
      category: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1741515042603-70545daeb0c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsZXR0dWNlJTIwc2FsYWQlMjBncmVlbnN8ZW58MXx8fHwxNzY4MTM1OTA5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 9,
      name: 'Organic Carrots (500g)',
      seller: 'Root & Shoot Farm',
      location: 'Countryside',
      price: 75,
      category: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1611048660183-dc688cc049f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJyb3RzJTIwb3JhbmdlJTIwdmVnZXRhYmxlc3xlbnwxfHx8fDE3NjgwNjM3NzV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 10,
      name: 'Fresh Mushrooms (250g)',
      seller: 'Forest Floor Farm',
      location: 'Mountain Area',
      price: 140,
      category: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1608331542023-37dc03862c45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNocm9vbXMlMjBmcmVzaCUyMG9yZ2FuaWN8ZW58MXx8fHwxNzY4MTM1OTA5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 11,
      name: 'Fresh Strawberries (500g)',
      seller: 'Berry Patch Farm',
      location: 'Highland Gardens',
      price: 220,
      category: 'Fruits',
      image: 'https://images.unsplash.com/photo-1710528184650-fc75ae862c13?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHJhd2JlcnJpZXMlMjBmcmVzaCUyMGJlcnJpZXN8ZW58MXx8fHwxNzY4MTM1OTEwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 12,
      name: 'Extra Virgin Olive Oil (500ml)',
      seller: 'Olive Grove',
      location: 'Artisan Market',
      price: 380,
      category: 'Pantry',
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbGl2ZSUyMG9pbCUyMGJvdHRsZXxlbnwxfHx8fDE3NjgwNTA4Mjl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ]);

  const myListings = [
    {
      id: 1,
      name: 'Organic Tomatoes',
      price: 95,
      image: 'https://images.unsplash.com/photo-1700064165267-8fa68ef07167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b21hdG9lcyUyMGZyZXNoJTIwcHJvZHVjZXxlbnwxfHx8fDE3NjgwNjI3NjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 2,
      name: 'Fresh Herbs',
      price: 85,
      image: 'https://images.unsplash.com/photo-1679061584104-534b7ec4afe6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZXJicyUyMHBsYW50cyUyMGZyZXNofGVufDF8fHx8MTc2ODEzNTkwOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const handleLogin = (type: 'buyer' | 'seller', email: string) => {
    // Simple demo authentication
    const validCredentials = {
      buyer: { email: 'buyer@msuiit.edu.ph', password: 'buyer123' },
      seller: { email: 'seller@msuiit.edu.ph', password: 'seller123' }
    };

    setUserType(type);
    setIsAuthenticated(true);
    setUserEmail(email);
    setShowLoginPage(false);
  };

  const handleBrowseAsGuest = () => {
    setUserType('guest');
    setIsAuthenticated(false);
    setShowLoginPage(false);
  };

  const handleLogout = () => {
    setUserType('guest');
    setIsAuthenticated(false);
    setUserEmail('');
    setShowLoginPage(true);
    setActivePage('dashboard');
  };

  const handleLoginPrompt = () => {
    setShowSignupPrompt(true);
  };

  const handleSignupFromPrompt = () => {
    setShowSignupPrompt(false);
    setShowLoginPage(true);
  };

  const handleSellerSignup = () => {
    setInitialUserType('seller');
    setShowLoginPage(true);
  };

  const handleAddProduct = (product: any) => {
    const newProduct = {
      id: Math.max(...products.map(p => p.id)) + 1,
      name: product.name,
      seller: userEmail.split('@')[0] + '\'s Store',
      location: product.location,
      price: product.price,
      category: product.category,
      image: product.image,
      stock: product.stock
    };
    setProducts([newProduct, ...products]);
  };

  const handleEditProduct = (editedProduct: any) => {
    setProducts(products.map(p => 
      p.id === editedProduct.id 
        ? {
            ...p,
            name: editedProduct.name,
            category: editedProduct.category,
            price: editedProduct.price,
            stock: editedProduct.stock,
            location: editedProduct.location,
            image: editedProduct.image
          }
        : p
    ));
  };

  const handleDeleteProduct = (productId: number) => {
    setProducts(products.filter(p => p.id !== productId));
  };

  // Mock saved addresses for sellers
  const sellerSavedAddresses = [
    {
      id: 'addr1',
      fullAddress: 'MSU-IIT Campus, Tibanga Highway, Iligan City',
      isDefault: true
    },
    {
      id: 'addr2',
      fullAddress: 'Engineering Building, MSU-IIT, Iligan City',
      isDefault: false
    },
    {
      id: 'addr3',
      fullAddress: 'Main Building, MSU-IIT, Tibanga, Iligan City',
      isDefault: false
    }
  ];

  const handlePurchase = (purchaseDetails: any) => {
    // Determine initial status based on payment method
    const initialStatus = purchaseDetails.paymentMethod === 'gcash' ? 'To Pay' : 'To Ship';
    
    const newPurchase = {
      id: `PO${Date.now()}`,
      product: {
        id: purchaseDetails.product.id,
        name: purchaseDetails.product.name,
        image: purchaseDetails.product.image,
        seller: purchaseDetails.product.seller
      },
      quantity: purchaseDetails.quantity,
      totalAmount: purchaseDetails.totalAmount,
      paymentMethod: purchaseDetails.paymentMethod,
      deliveryAddress: purchaseDetails.deliveryAddress,
      status: initialStatus,
      orderDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      trackingNumber: `TRK${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    };

    setPurchases([newPurchase, ...purchases]);
    
    // Don't auto-open here - let the confirmation modal handle it via clicking
  };

  const handleUpdatePurchaseStatus = (purchaseId: string, newStatus: 'To Pay' | 'To Ship' | 'To Receive' | 'Completed' | 'Cancelled') => {
    setPurchases(purchases.map(purchase => 
      purchase.id === purchaseId ? { ...purchase, status: newStatus } : purchase
    ));
  };

  // Show login page initially
  if (showLoginPage) {
    return (
      <>
        <LoginPage onLogin={handleLogin} onBrowseAsGuest={handleBrowseAsGuest} initialUserType={initialUserType} />
        <Toaster position="top-right" richColors />
      </>
    );
  }

  // Show buyer view for guest or logged-in buyer
  if (userType === 'buyer' || userType === 'guest') {
    return (
      <>
        <Toaster position="top-right" richColors />
        <BuyerView 
          products={products} 
          onLoginPrompt={handleLoginPrompt}
          isLoggedIn={isAuthenticated && userType === 'buyer'}
          userEmail={userEmail}
          onSellerSignup={handleSellerSignup}
          onLogout={handleLogout}
          profilePicture={buyerProfilePicture}
          onProfilePictureChange={setBuyerProfilePicture}
          fullName={buyerFullName}
          onFullNameChange={setBuyerFullName}
        />
        {showSignupPrompt && (
          <SignupPrompt 
            onClose={() => setShowSignupPrompt(false)} 
            onSignup={handleSignupFromPrompt}
          />
        )}
      </>
    );
  }

  // Show seller dashboard
  return (
    <>
      <Toaster position="top-right" richColors />

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => {
            setShowLogoutConfirm(false);
            handleLogout();
          }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* Show Pro Payment Page */}
      {showProPayment && (
        <ProPaymentPage
          onBack={() => setShowProPayment(false)}
          onPaymentSuccess={() => {
            setShowProPayment(false);
            setIsSellerPro(true);
          }}
          userType="seller"
        />
      )}

      {/* Show Dashboard only if not showing payment */}
      {!showProPayment && (
        <div className="flex h-screen bg-[#F9FAFB]">
          {/* Show Profile Page as Full Page */}
          {showSellerProfileDetail && (
            <SellerProfileDetailPage 
              userEmail={userEmail} 
              onClose={() => setShowSellerProfileDetail(false)}
              onOpenListings={() => {
                setShowSellerProfileDetail(false);
                setShowMyListings(true);
              }}
              onOpenPurchases={() => {
                setShowSellerProfileDetail(false);
                setShowMyPurchases(true);
              }}
              onNavigateToDashboard={() => {
                setShowSellerProfileDetail(false);
                setActivePage('dashboard');
              }}
              onNavigateToMarketplace={() => {
                setShowSellerProfileDetail(false);
                setActivePage('marketplace');
              }}
              onLogout={handleLogout}
              onOpenProModal={() => {
                setShowSellerProfileDetail(false);
                setShowProPayment(true);
              }}
            />
          )}

          {/* Only show dashboard when profile is not shown */}
          {!showSellerProfileDetail && (
            <>
              {/* My Listings Page Modal */}
              {showMyListings && (
                <MyListingsPage onClose={() => setShowMyListings(false)} onAddProductToMarketplace={handleAddProduct} />
              )}

              {/* My Purchases Page Modal */}
              {showMyPurchases && (
                <MyPurchasesPage 
                  onClose={() => setShowMyPurchases(false)} 
                  purchases={purchases}
                  onUpdatePurchaseStatus={handleUpdatePurchaseStatus}
                />
              )}

              {/* Left Sidebar */}
              <aside className="w-64 bg-white p-6 flex flex-col border-r border-gray-100">
                <div className="flex items-center gap-2 mb-8">
                  <div className="w-8 h-8 bg-[#4A7C59] rounded-lg flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-0.5">
                      <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
                    </div>
                  </div>
                  <span className="text-[#2C3E2E]">Agrikultivate</span>
                </div>

                <nav className="flex-1 space-y-2">
                  <button 
                    onClick={() => setActivePage('dashboard')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activePage === 'dashboard' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <Home size={20} />
                    <span>Dashboard</span>
                  </button>
                  <button 
                    onClick={() => setActivePage('my-products')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activePage === 'my-products' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <Package size={20} />
                    <span>My Product Listings</span>
                  </button>
                  <button 
                    onClick={() => setActivePage('messages')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${
                      activePage === 'messages' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <MessageCircle size={20} />
                    <span>Messages</span>
                  </button>
                  <button 
                    onClick={() => setActivePage('transactions')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activePage === 'transactions' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <CreditCard size={20} />
                    <span>Transactions</span>
                  </button>
                  <button 
                    onClick={() => setActivePage('settings')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activePage === 'settings' ? 'bg-[#4A7C59] text-white' : 'text-[#2C3E2E] hover:bg-[#F5F1E8]'
                    }`}
                  >
                    <Settings size={20} />
                    <span>Settings</span>
                  </button>
                </nav>

                <button 
                  onClick={() => setShowLogoutConfirm(true)}
                  className="flex items-center gap-3 px-4 py-3 text-[#2C3E2E] hover:bg-[#F5F1E8] rounded-xl transition-all"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </aside>

              {/* Main Content */}
              <main className="flex-1 overflow-y-auto p-8 px-12">{/* Increased horizontal padding for better space usage */}
                {/* Header with Profile Icon */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="text-[#2C3E2E] mb-2">
                      Hello, {userEmail.split('@')[0]}!👋
                    </h1>
                    <p className="text-[#6B7C6E]">Welcome to Agrikultivate — manage your products!</p>
                  </div>
                  
                  {/* Profile Icon */}
                  <button 
                    onClick={() => setShowSellerProfileDetail(true)}
                    className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-all group"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <img src={defaultAvatar} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                    <div className="text-left">
                      <p className="text-[#2C3E2E] text-sm">{userEmail.split('@')[0]}</p>
                      <p className="text-[#6B7C6E] text-xs">View Profile</p>
                    </div>
                  </button>
                </div>

                {/* Search Bar */}
                <div className="flex gap-3 mb-8">
                  <div className="flex-1 relative">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7C6E]" size={20} />
                    <input
                      type="text"
                      placeholder="Search sellers or products"
                      className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A7C59]"
                    />
                  </div>
                  <button className="px-6 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors flex items-center gap-2">
                    <SearchIcon size={20} />
                    Search
                  </button>
                </div>

                {/* Render Different Views Based on Active Page */}
                {activePage === 'dashboard' && <DashboardView products={products} userEmail={userEmail} />}
                {activePage === 'my-products' && <MyProductListingsView products={products} userEmail={userEmail} onAddProduct={handleAddProduct} onEditProduct={handleEditProduct} onDeleteProduct={handleDeleteProduct} />}
                {activePage === 'messages' && (
                  <div className="text-center py-20">
                    <div className="text-6xl mb-4">💬</div>
                    <h2 className="text-[#2C3E2E] mb-2">Messages</h2>
                    <p className="text-[#6B7C6E]">Connect with your buyers</p>
                  </div>
                )}
                {activePage === 'transactions' && <TransactionsView />}
                {activePage === 'settings' && (
                  <div className="text-center py-20">
                    <div className="text-6xl mb-4">⚙️</div>
                    <h2 className="text-[#2C3E2E] mb-2">Settings</h2>
                    <p className="text-[#6B7C6E]">Manage your account preferences</p>
                  </div>
                )}
              </main>
            </>
          )}
        </div>
      )}
    </>
  );
}

function MyListingCard({ listing }: { listing: any }) {
  return (
    <div className="flex gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
      <div className="w-16 h-16 bg-gradient-to-br from-[#902028] to-[#902828] rounded-lg overflow-hidden flex-shrink-0">
        <ImageWithFallback
          src={listing.image}
          alt={listing.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[#000000] text-sm truncate">{listing.name}</p>
        <p className="text-[#902020] text-sm">₱{listing.price}</p>
      </div>
    </div>
  );
}