import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/admin/login');
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-nav">
        <Link to="/admin/products">Manage Products</Link>
        <Link to="/admin/orders">View Orders</Link>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
      <div className="admin-content">
        <Routes>
          <Route path="/" element={<div>Select an option from the left</div>} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
