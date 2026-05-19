import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple hardcoded password for demonstration
    if (password === 'admin123') {
      localStorage.setItem('isAdmin', 'true');
      navigate('/admin');
    } else {
      alert('Invalid password');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Admin Access</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="Enter admin password"
              required 
            />
          </div>
          <button type="submit" className="login-btn">Login</button>
        </form>
        <p className="hint">Hint: use 'admin123'</p>
      </div>
    </div>
  );
};

export default AdminLogin;
