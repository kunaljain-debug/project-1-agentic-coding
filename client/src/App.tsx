import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ShoppingCart, Package, LayoutDashboard } from 'lucide-react';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center">
                <Link to="/" className="text-xl font-bold text-indigo-600 flex items-center gap-2">
                  <Package size={24} />
                  <span>ShopNow</span>
                </Link>
              </div>
              <div className="flex items-center gap-6">
                <Link to="/" className="text-gray-600 hover:text-indigo-600">Products</Link>
                <Link to="/orders" className="text-gray-600 hover:text-indigo-600">My Orders</Link>
                <Link to="/cart" className="text-gray-600 hover:text-indigo-600 flex items-center gap-1">
                  <ShoppingCart size={20} />
                  <span>Cart</span>
                </Link>
                <Link to="/admin" className="text-gray-600 hover:text-indigo-600 flex items-center gap-1">
                  <LayoutDashboard size={20} />
                  <span>Admin</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<MyOrders />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route 
              path="/admin/*" 
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
