import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Footer from './Footer';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { useWishlist } from './WishlistContext';
import ShoppingAssistant from './ShoppingAssistant';
import {
  SearchIcon,
  UserIcon,
  BellIcon,
  CartIcon,
  TruckIcon,
  RotateIcon,
  ChevronDownIcon,
  XIcon,
  ArrowUpIcon,
  ZapIcon,
  HeartIcon,
  BagLogoIcon,
} from './Icons';

const navItems = [
  { id: 'nav-smartphone', label: 'Smartphones', slug: 'smartphone', brands: ['Apple', 'Samsung', 'Redmi', 'OnePlus'] },
  { id: 'nav-clothes', label: 'Fashion', slug: 'clothes', brands: ['Nike', 'Puma', "Levi's", 'H&M'] },
  { id: 'nav-kitchen', label: 'Kitchen Appliances', slug: 'kitchen', brands: ['Philips', 'Prestige', 'Bajaj', 'LG'] },
  { id: 'nav-sports', label: 'Sports', slug: 'sports', brands: ['Nike', 'Adidas', 'Puma', 'Yonex'] },
  { id: 'nav-global', label: 'Global Shopping', slug: 'global', brands: ['Amazon', 'Alibaba', 'eBay'] },
  { id: 'nav-essential', label: 'Essentials', slug: 'essential', brands: ['Daily Use', 'Groceries', 'Home Care'] },
  { id: 'nav-other', label: 'Others', slug: 'other', brands: ['Accessories', 'Gift Cards'] },
];

function Layout() {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { cartItems } = useCart();
  const { user } = useAuth();
  const { wishlistCount } = useWishlist();

  // Show the floating "back to top" button after scrolling a bit
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    if (q) {
      navigate(`/search/${encodeURIComponent(q)}`);
    }
  };

  return (
    <div className="app-shell">
      {/* Announcement bar */}
      <div className="topbar">
        <div className="topbar-inner">
          <nav>
            <span className="topbar-item"><TruckIcon size={14} /> Free delivery on orders over ₹499</span>
            <span className="topbar-item"><RotateIcon size={14} /> 7-day easy returns</span>
          </nav>
          <Link to="/order-status">Track your order</Link>
        </div>
      </div>

      {/* Main header */}
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="logo" aria-label="ShoppingHub home">
            <span className="logo-mark"><BagLogoIcon size={19} /></span>
            <span>Shopping<span className="logo-accent">Hub</span></span>
          </Link>

          <form className="header-search" onSubmit={handleSearch} role="search">
            <SearchIcon size={17} />
            <input
              type="text"
              placeholder="Search for products, brands and more"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              aria-label="Search products"
            />
            <button type="submit">
              <SearchIcon size={15} /> Search
            </button>
          </form>

          <div className="header-actions">
            <Link to="/signin" className="header-action">
              <UserIcon size={19} />
              <span className="action-label">
                {user ? `Hi, ${user.name.split(' ')[0]}` : 'Sign In'}
              </span>
            </Link>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="header-action"
                aria-label="Notifications"
                onClick={() => setShowNotifications((v) => !v)}
              >
                <BellIcon size={19} />
                <span className="action-dot" />
              </button>
              {showNotifications && (
                <div className="dropdown-panel">
                  <div className="dropdown-head">
                    Notifications
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: 0, fontSize: 12 }}
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      <XIcon size={13} />
                    </button>
                  </div>
                  <div className="dropdown-body">
                    You're all caught up.
                    <br />
                    New deals and order updates will appear here.
                  </div>
                </div>
              )}
            </div>

            <Link to="/cart" className="header-action">
              <CartIcon size={19} />
              <span className="action-label">Cart</span>
              {cartItems.length > 0 && (
                <span className="cart-badge">{cartItems.length}</span>
              )}
            </Link>

            <Link to="/wishlist" className="header-action" aria-label="Wishlist">
              <HeartIcon size={19} filled={wishlistCount > 0} />
              <span className="action-label">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="cart-badge" style={{ backgroundColor: '#e0245e', borderColor: 'var(--navy-900)' }}>
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Category bar */}
      <nav className="cat-bar" aria-label="Product categories">
        <div className="cat-inner">
          {navItems.map((item) => (
            <div
              key={item.id}
              className="cat-item"
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <button
                type="button"
                className="cat-link"
                onClick={() => navigate(`/category/${item.slug}`)}
              >
                {item.label}
                <ChevronDownIcon />
              </button>
              {hovered === item.id && (
                <div className="cat-dropdown">
                  {item.brands.map((brand) => (
                    <a
                      key={brand}
                      onClick={(e) => {
                        e.preventDefault();
                        setHovered(null);
                        navigate(`/search/${encodeURIComponent(brand)}`);
                      }}
                      href={`/search/${encodeURIComponent(brand)}`}
                    >
                      {brand}
                      <span style={{ fontSize: 11, color: 'var(--faint)' }}>{'›'}</span>
                    </a>
                  ))}
                  <div className="cat-sep" />
                  <a
                    onClick={(e) => {
                      e.preventDefault();
                      setHovered(null);
                      navigate(`/category/${item.slug}`);
                    }}
                    href={`/category/${item.slug}`}
                    style={{ fontWeight: 700 }}
                  >
                    View all
                    <span style={{ fontSize: 11 }}>{'›'}</span>
                  </a>
                </div>
              )}
            </div>
          ))}

          <div
            className="cat-item"
            onMouseEnter={() => setHovered('offers')}
            onMouseLeave={() => setHovered(null)}
          >
            <button
              type="button"
              className="cat-link"
              style={{ color: 'var(--accent-dark)' }}
              onClick={() => navigate('/')}
            >
              <ZapIcon size={15} /> Offers
              <ChevronDownIcon />
            </button>
            {hovered === 'offers' && (
              <div className="cat-dropdown">
                <Link to="/#deals" onClick={() => setHovered(null)}>Deal of the Day</Link>
                <Link to="/#offers" onClick={() => setHovered(null)}>Festival Offers</Link>
                <Link to="/#sale" onClick={() => setHovered(null)}>Sale</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Page content */}
      <div className="page">
        <Outlet />
      </div>

      {/* Floating back-to-top */}
      <button
        type="button"
        className={`back-to-top${showTop ? ' visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <ArrowUpIcon size={20} />
      </button>

      {/* Hub AI — shopping assistant (on every page) */}
      <ShoppingAssistant />

      <Footer />
    </div>
  );
}

export default Layout;
