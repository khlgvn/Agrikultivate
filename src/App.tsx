import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { LoginPage } from './components/LoginPage';
import { BuyerView } from './components/BuyerView';
import { SellerDashboard } from './components/SellerDashboard';
import { SignupPrompt } from './components/SignupPrompt';
import { ChatOverlay } from './components/ChatOverlay';
import { useAuth } from './context/AuthContext';
import { useProducts } from './context/ProductContext';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const {
    isAuthenticated,
    userType,
    userEmail,
    logout,
    login,
    browseAsGuest,
    buyerProfilePicture,
    setBuyerProfilePicture,
    buyerFullName,
    buyerFirstName,
    setBuyerFullName
  } = useAuth();

  const { products } = useProducts();
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);

  return (
    <>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Login - only redirect if already fully authenticated */}
        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to={userType === 'seller' ? '/seller' : userType === 'admin' ? '/admin' : '/'} replace />
              : <LoginPage
                onLogin={login}
                onBrowseAsGuest={browseAsGuest}
                initialUserType="buyer"
              />
          }
        />

        {/* Buyer / Guest */}
        <Route
          path="/*"
          element={
            isAuthenticated && userType === 'seller'
              ? <Navigate to="/seller" replace />
              : isAuthenticated && userType === 'admin'
              ? <Navigate to="/admin" replace />
              : <BuyerView
                products={products}
                onLoginPrompt={() => setShowSignupPrompt(true)}
                isLoggedIn={isAuthenticated && userType === 'buyer'}
                userEmail={userEmail}
                onLogout={logout}
                profilePicture={buyerProfilePicture}
                onProfilePictureChange={setBuyerProfilePicture}
                fullName={buyerFirstName || buyerFullName}
                onFullNameChange={setBuyerFullName}
              />
          }
        />

        {/* Seller Dashboard */}
        <Route
          path="/seller/*"
          element={
            isAuthenticated && userType === 'seller'
              ? <SellerDashboard />
              : <Navigate to="/login" replace />
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin/*"
          element={
            isAuthenticated && userType === 'admin'
              ? <AdminDashboard />
              : <Navigate to="/login" replace />
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showSignupPrompt && (
        <SignupPrompt
          onClose={() => setShowSignupPrompt(false)}
          onSignup={() => setShowSignupPrompt(false)}
        />
      )}
      {/* Global floating chat overlay - rendered outside Routes so it persists navigation */}
      <ChatOverlay />
    </>
  );
}