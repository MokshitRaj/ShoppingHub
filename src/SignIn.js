import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { CartIcon, ArrowLeftIcon, UserIcon, ArrowRightIcon, BagLogoIcon } from './Icons';

function SignIn() {
  const navigate = useNavigate();
  const { user, signIn, register, signOut } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState('');
  const [busy, setBusy] = useState(false);

  /* ---------- Signed in: account panel ---------- */
  if (user) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 900 }}>
          <div className="auth-wrap">
            <div className="card-panel auth-card">
              <div className="auth-brand">
                <div className="logo-mark" style={{ width: 54, height: 54, borderRadius: 16, fontSize: 22, color: '#fff', background: 'var(--primary)', marginBottom: 14 }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <h1>{user.name}</h1>
                <p>{user.email}</p>
              </div>

              <div className="alert-success" style={{ marginBottom: 18 }}>
                <span style={{ fontWeight: 700 }}>✓</span>
                You are signed in. Your orders, payments and cart are saved to your account
                on the server.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn-brand btn-lg"
                  onClick={() => navigate('/order-status')}
                >
                  <UserIcon size={16} /> My Orders <ArrowRightIcon size={15} />
                </button>
                <button
                  type="button"
                  className="btn-outline btn-lg"
                  onClick={() => navigate('/cart')}
                >
                  <CartIcon size={16} /> View Cart
                </button>
                <button
                  type="button"
                  className="btn-outline-accent btn-lg"
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }}
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Signed out: auth form ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors('');

    if (!isLogin && !fullName.trim()) {
      setErrors('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrors('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await register(fullName.trim(), email, password);
      }
      navigate('/');
    } catch (err) {
      setErrors(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 900 }}>
        <div className="auth-wrap">
          <div className="card-panel auth-card">
            <div className="auth-brand">
              <div className="logo-mark"><BagLogoIcon size={30} /></div>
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
                onClick={() => { setIsLogin(true); setErrors(''); }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                className={!isLogin ? 'active' : ''}
                onClick={() => { setIsLogin(false); setErrors(''); }}
              >
                Register
              </button>
            </div>

            {errors && (
              <div className="alert-error" role="alert"><span>✕</span> {errors}</div>
            )}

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
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                />
              </div>

              <button type="submit" className="btn-brand btn-lg btn-block" style={{ marginTop: 6 }} disabled={busy}>
                {busy ? 'Please wait…' : isLogin ? 'Sign In' : 'Create Account'}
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
