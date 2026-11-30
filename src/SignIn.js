import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartIcon, ArrowLeftIcon } from './Icons';

function SignIn() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/');
  };

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 900 }}>
        <div className="auth-wrap">
          <div className="card-panel auth-card">
            <div className="auth-brand">
              <div className="logo-mark"><CartIcon size={24} /></div>
              <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
              <p>
                {isLogin
                  ? 'Sign in to continue shopping on ShoppingHub'
                  : 'Join ShoppingHub — it only takes a minute'}
              </p>
            </div>

            {/* Toggle */}
            <div className="tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                className={isLogin ? 'active' : ''}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                className={!isLogin ? 'active' : ''}
                onClick={() => setIsLogin(false)}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Name — only for register */}
              {!isLogin && (
                <div className="field">
                  <label className="field-label" htmlFor="fullName">Full name</label>
                  <input
                    id="fullName"
                    type="text"
                    className="input"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div className="field">
                <label className="field-label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-brand btn-lg btn-block" style={{ marginTop: 6 }}>
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => navigate('/')}
              >
                <ArrowLeftIcon size={14} /> Back to home
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default SignIn;
