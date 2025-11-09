import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'
import SellerRoute from './components/common/SellerRoute'

// Pages
import HomePage from './pages/Home'
import ProductsPage from './pages/Products'
import ProductDetailPage from './pages/ProductDetail'
import CartPage from './pages/Cart'
import CheckoutPage from './pages/Checkout'
import LoginPage from './pages/auth/Login'
import RegisterPage from './pages/auth/Register'
import ActivatePage from './pages/auth/Activate'
import ProfilePage from './pages/auth/Profile'
import ForgotPasswordPage from './pages/auth/ForgotPassword'
import ResetPasswordPage from './pages/auth/ResetPassword'
import OrdersPage from './pages/Orders'
import OrderDetailPage from './pages/OrderDetail'
import WishlistPage from './pages/Wishlist'

// Seller Pages
import SellerDashboard from './pages/seller/Dashboard'
import SellerProducts from './pages/seller/Products'
import SellerProductCreate from './pages/seller/ProductCreate'
import SellerProductEdit from './pages/seller/ProductEdit'
import SellerOrders from './pages/seller/Orders'
import SellerOrderDetail from './pages/seller/OrderDetail'

import { loadUser } from './store/slices/authSlice'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    // Load user on app mount if token exists
    const token = localStorage.getItem('accessToken')
    if (token) {
      dispatch(loadUser())
    }
  }, [dispatch])

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="activate/:token" element={<ActivatePage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password/:token" element={<ResetPasswordPage />} />
        
        {/* Protected Routes */}
        <Route path="cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="orders/:orderNumber" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
        
        {/* Seller Routes */}
        <Route path="seller/dashboard" element={<SellerRoute><SellerDashboard /></SellerRoute>} />
        <Route path="seller/products" element={<SellerRoute><SellerProducts /></SellerRoute>} />
        <Route path="seller/products/create" element={<SellerRoute><SellerProductCreate /></SellerRoute>} />
        <Route path="seller/products/edit/:slug" element={<SellerRoute><SellerProductEdit /></SellerRoute>} />
        <Route path="seller/orders" element={<SellerRoute><SellerOrders /></SellerRoute>} />
        <Route path="seller/orders/:orderNumber" element={<SellerRoute><SellerOrderDetail /></SellerRoute>} />
      </Route>
    </Routes>
  )
}

export default App

