import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const Login = () => {
  const [loginType, setLoginType] = useState(''); // '', 'customer', 'admin'
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    membershipType: 'basic'
  });
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const fetchCustomerCount = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/customers/count');
      if (response.ok) {
        const data = await response.json();
        setTotalCustomers(data.count || 0);
      }
    } catch (error) {
      console.error('Error fetching customer count:', error);
      setTotalCustomers(0);
    }
  };

  useEffect(() => {
    if (loginType) {
      fetchCustomerCount();
    }
  }, [loginType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = isLogin 
      ? await login(formData.email, formData.password)
      : await register({ ...formData, role: 'customer' });

    if (result.success) {
      // Use user data from login result for immediate routing
      const userRole = result.user?.role;
      console.log('Login successful, user role:', userRole);
      console.log('Full user data:', result.user);
      
      if (userRole === 'admin') {
        console.log('Navigating to admin dashboard');
        navigate('/admin');
        // Force redirect if navigate doesn't work
        setTimeout(() => {
          if (window.location.pathname !== '/admin') {
            window.location.href = '/admin';
          }
        }, 100);
      } else {
        console.log('Navigating to customer dashboard');
        navigate('/customer');
      }
    } else {
      setError(result.message);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Login type selection screen
  if (!loginType) {
    return (
      <div className="login-container">
        <div className="login-form">
          <h2>Select Login Type</h2>
          <div style={{display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '30px'}}>
            <button 
              className="btn" 
              style={{background: '#667eea', padding: '15px', fontSize: '16px'}}
              onClick={() => setLoginType('customer')}
            >
              Customer Login
            </button>
            <button 
              className="btn" 
              style={{background: '#764ba2', padding: '15px', fontSize: '16px'}}
              onClick={() => setLoginType('admin')}
            >
              Admin Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <div style={{display: 'flex', alignItems: 'center', marginBottom: '20px'}}>
          <button 
            type="button" 
            onClick={() => setLoginType('')}
            style={{background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', marginRight: '10px'}}
          >
            ←
          </button>
          <h2>{loginType === 'admin' ? 'Admin' : 'Customer'} {isLogin ? 'Login' : 'Register'}</h2>
        </div>
        
        {error && <div style={{color: 'red', marginBottom: '15px', textAlign: 'center'}}>{error}</div>}
        
        {!isLogin && (
          <>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Membership Type</label>
              <select
                name="membershipType"
                value={formData.membershipType}
                onChange={handleChange}
              >
                <option value="basic">Basic</option>
                <option value="premium">Premium</option>
                <option value="vip">VIP</option>
              </select>
            </div>
          </>
        )}
        
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Password</label>
          <div style={{position: 'relative'}}>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{paddingRight: '40px'}}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
        </div>
        
        <button type="submit" className="btn">
          {isLogin ? 'Login' : 'Register'}
        </button>
        
        {loginType !== 'admin' && (
          <p style={{textAlign: 'center', marginTop: '20px'}}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              style={{background: 'none', border: 'none', color: '#667eea', cursor: 'pointer'}}
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </p>
        )}
        
        {isLogin && loginType === 'admin' && (
          <div style={{marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '5px'}}>
            <p><strong>Demo Account:</strong></p>
            <p>Admin: admin@gym.com / admin123</p>
            <p style={{marginTop: '10px', fontSize: '14px', color: '#666'}}>
              📊 Total Customers: <strong>{totalCustomers}</strong>
            </p>
          </div>
        )}
      </form>
    </div>
  );
};

export default Login;