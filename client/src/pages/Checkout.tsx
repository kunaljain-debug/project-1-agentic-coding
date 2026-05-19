import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getSessionId } from '../utils/api';

const Checkout = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/checkout', { sessionId: getSessionId() });
      alert('Order placed successfully!');
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      <form onSubmit={handlePlaceOrder} className="checkout-form">
        <div className="form-group">
          <label>Full Name</label>
          <input type="text" required placeholder="John Doe" />
        </div>
        <div className="form-group">
          <label>Shipping Address</label>
          <textarea required placeholder="123 Main St, City, Country"></textarea>
        </div>
        <div className="form-group">
          <label>Card Details (Mock)</label>
          <input type="text" placeholder="1234 5678 1234 5678" disabled />
          <p className="hint">Payment is ignored for this project</p>
        </div>
        <button type="submit" disabled={loading} className="place-order-btn">
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
