import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Footer from './Footer';
import { useCart } from './CartContext';
import OrderConfirmation from './OrderConfirmation';

const navItems = [
  { id: 'nav_44', label: 'Smart Phone', brands: ['Apple', 'Samsung', 'Redmi', 'OnePlus'] },
  { id: 'nav_45', label: 'Clothes', brands: ['Nike', 'Puma', 'Zara', 'H&M'] },
  { id: 'nav_46', label: 'Kitchen Appliances', brands: ['Philips', 'Prestige', 'Bajaj'] },
  { id: 'nav_47', label: 'Sports', brands: ['Nike', 'Adidas', 'Puma'] },
  { id: 'nav_48', label: 'Global Shopping', brands: ['Amazon', 'Alibaba', 'eBay'] },
  { id: 'nav_49', label: 'Essential', brands: ['Daily Use', 'Groceries', 'Home Care'] },
  { id: 'nav_50', label: 'Other', brands: ['Accessories', 'Gift Cards'] },
];

function Layout() {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const { cartItems } = useCart();

  const handleSearch = () => {
    
    if (searchText.trim()) {
      navigate(`/search/${searchText}`);
    }
    
  };
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <a className="navbar-brand" href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>
            ShoppingHUB
          </a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <Link className="nav-link active" to="/">Home</Link>
              </li>
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">Offers</a>
                <ul className="dropdown-menu dropdown-menu-dark">
                  <li><a className="dropdown-item" href="#">Deal of the Day</a></li>
                  <li><a className="dropdown-item" href="#">Festival Offers</a></li>
                  <li><a className="dropdown-item" href="#">Sale</a></li>
                </ul>
              </li>
              <li className="nav-item dropdown">
  <a
    className="nav-link dropdown-toggle"
    href="#"
    role="button"
    data-bs-toggle="dropdown"
  >
    Return ↩ & Order Status 📦
  </a>

  <ul className="dropdown-menu">
    <li>
      <Link className="dropdown-item" to="/order-status">
        Order Status 📦
      </Link>
    </li>

    <li>
      <Link className="dropdown-item" to="/returns/123">
        Return Product ↩
      </Link>
    </li>
  </ul>
</li>
              <li className="nav-item">
                <Link className="nav-link" to="/signin">Sign In</Link>
              </li>
            </ul>
            {/* Bell Icon with Notification Dropdown */}
            <li className="nav-item me-3" style={{ position: 'relative', listStyle: 'none' }}>
              <span
                className="nav-link fs-5"
                style={{ cursor: 'pointer' }}
                onClick={() => setShowNotifications(!showNotifications)} >
                🔔
              </span>
              {showNotifications && (
                <div style={{ position: 'absolute', top: '100%', right: '0', width: '300px', backgroundColor: '#fff', borderRadius: '10px', boxShadow: '0 4px 16px rgba(0,0,0,0.15)', zIndex: 999 }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 'bold', color: '#333', fontSize: '14px' }}>Notifications</span>
                  </div>
                  <div style={{ padding: '40px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
                    No notifications yet
                  </div>
                </div>
              )}
            </li>
            <li className="nav-item me-3">
  <Link className="nav-link fs-4" to="/cart" style={{ position: 'relative' }}>
    🛒
    {cartItems.length > 0 && (
      <span style={{
        position: 'absolute',
        top: '-5px',
        right: '-8px',
        backgroundColor: 'red',
        color: 'white',
        borderRadius: '50%',
        padding: '1px 5px',
        fontSize: '11px',
        fontWeight: 'bold'
      }}>
        {cartItems.length}
      </span>
    )}
  </Link>
</li>
<form className="d-flex" onSubmit={(e) => { e.preventDefault(); handleSearch(); }}>
  <input
    className="form-control me-2"
    type="search"
    placeholder="Search"
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}/>
  <button className="btn btn-outline-success" type="submit">Search</button>
</form>
          </div>
        </div>
      </nav>
      {/* Category Bar with Dropdown */}
      <div style={{ backgroundColor: '#3c81c5', width: '100%' }}>
        <ul style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', listStyle: 'none', gap: '20px', padding: '10px 20px', margin: '0' }}>
          {navItems.map((item) => (
            <li key={item.id}
              style={{ position: 'relative' }}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}>
              <span
                onClick={() => navigate(`/category/${item.label.toLowerCase().replace(/ /g, '')}`)}
                style={{ color: '#fff', fontWeight: '500', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                {item.label} ▾
              </span>
              {hovered === item.id && (
                <div style={{ position: 'absolute', top: '100%', left: '0', backgroundColor: '#fff', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)', minWidth: '150px', zIndex: 999 }}>
                  {item.brands.map((brand, i) => (
                    <div key={i}
                      style={{ padding: '10px 16px', fontSize: '13px', color: '#333', cursor: 'pointer', borderBottom: i < item.brands.length - 1 ? '1px solid #eee' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f0f4f8'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}>
                      {brand}
                    </div>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Page Content */}
<div style={{ flex: 1, overflowY: 'auto' }}>
        <Outlet />
      </div>

      {/* Footer OUTSIDE the scrollable div */}
      <Footer />
    </div>
  );
}

export default Layout;