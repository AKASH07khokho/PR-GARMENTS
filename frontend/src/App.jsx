import { HashRouter as BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/AuthPages';
import { MyAccountPage, MyOrdersPage, OrderTrackingPage } from './pages/AccountOrdersPages';
import { AboutPage, ContactPage, FaqPage, PrivacyPolicyPage, TermsPage, ReturnPolicyPage } from './pages/InfoPages';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage presetCategory="all" title="Shop All Collections" />} />
              <Route path="/men" element={<ShopPage presetCategory="men" title="Men Collection" />} />
              <Route path="/women" element={<ShopPage presetCategory="women" title="Women Collection" />} />
              <Route path="/kids" element={<ShopPage presetCategory="kids" title="Kids Collection" />} />
              <Route path="/new-arrivals" element={<ShopPage presetCategory="all" title="New Arrivals" newArrivalOnly />} />
              <Route path="/best-sellers" element={<ShopPage presetCategory="all" title="Best Sellers" bestSellerOnly />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/account" element={<MyAccountPage />} />
              <Route path="/orders" element={<MyOrdersPage />} />
              <Route path="/track-order" element={<OrderTrackingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/return-policy" element={<ReturnPolicyPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </MainLayout>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
