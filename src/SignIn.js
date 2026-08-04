import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SignIn() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);

  return (
    <main style={{ backgroundColor: '#accaf3', padding: '40px 20px', minHeight:'100%' }}>
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '10px',
        padding: '30px',
        maxWidth: '400px',
        margin: '0 auto',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        {/* Toggle Login / Register */}
        <div style={{ display: 'flex', marginBottom: '20px' }}>
          <button
            onClick={() => setIsLogin(true)}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: isLogin ? '#3c81c5' : '#f5f5f5',
              color: isLogin ? '#fff' : '#333',
              border: 'none',
              borderRadius: '6px 0 0 6px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => setIsLogin(false)}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: !isLogin ? '#3c81c5' : '#f5f5f5',
              color: !isLogin ? '#fff' : '#333',
              border: 'none',
              borderRadius: '0 6px 6px 0',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Register
          </button>
        </div>
        <h4 style={{ textAlign: 'center', marginBottom: '20px' }}>
          {isLogin ? 'Welcome To ShoppingHUB' : 'Create Account'}
        </h4>
        {/* Name field — only for Register */}
        {!isLogin && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '14px', color: '#555' }}>Full Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              className="form-control"
              style={{ marginTop: '5px' }}
            />
          </div>
        )}
        {/* Email */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ fontSize: '14px', color: '#555' }}>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            className="form-control"
            style={{ marginTop: '5px' }}
          />
        </div>
        {/* Password */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '14px', color: '#555' }}>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            className="form-control"
            style={{ marginTop: '5px' }}
          />
        </div>
        {/* Submit Button */}
        <button
          className="btn btn-primary"
          style={{ width: '100%', padding: '10px', fontWeight: 'bold' }}
          onClick={() => navigate('/')}
        >
          {isLogin ? 'Sign In' : 'Register'}
        </button>

        {/* Back Button */}
        <button
          className="btn btn-outline-secondary"
          style={{ width: '100%', padding: '10px', marginTop: '10px' }}
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>
      </div>
    </main>
  );
}

export default SignIn;