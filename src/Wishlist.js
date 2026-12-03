import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from './CartContext';
import { useWishlist } from './WishlistContext';
import ProductMedia from './ProductMedia';
import { StarIcon, HeartIcon, CartIcon } from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 900 }}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">Wishlist</span>
          </nav>
          <div className="card-panel empty-state" style={{ marginTop: 22 }}>
            <div className="empty-icon" style={{ background: '#fdeaea', color: '#dc2626' }}>
              <HeartIcon size={28} />
            </div>
            <h3>Your wishlist is empty</h3>
            <p>Tap the heart on any product to save it here for later.</p>
            <Link to="/" className="btn-brand">Discover Products</Link>
          </div>
        </div>
      </main>
    );
  }

  const addAllToCart = () => {
    wishlist.forEach((p) => addToCart(p));
    clearWishlist();
    navigate('/cart');
  };

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1240 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">Wishlist</span>
        </nav>

        <div className="section-head" style={{ marginTop: 0 }}>
          <div>
            <h1 className="page-title">My Wishlist</h1>
            <p className="page-subtitle">{wishlist.length} saved item{wishlist.length === 1 ? '' : 's'}</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-accent btn-sm" onClick={addAllToCart}>
              <CartIcon size={14} /> Add all to cart
            </button>
            <button type="button" className="btn-outline btn-sm" onClick={clearWishlist}>
              Clear wishlist
            </button>
          </div>
        </div>

        <div className="product-grid" style={{ marginTop: 20 }}>
          {wishlist.map((p) => (
            <div key={p.id} className="wishlist-tile">
              <div onClick={() => navigate(`/product/${p.id}`)} style={{ cursor: 'pointer' }}>
                <ProductMedia product={p} variant="card" />
              </div>
              <button
                type="button"
                className="p-card__heart active"
                aria-label={`Remove ${p.title} from wishlist`}
                onClick={() => removeFromWishlist(p.id)}
                style={{ position: 'absolute', top: 10, right: 10, zIndex: 5 }}
              >
                <HeartIcon filled size={15} />
              </button>
              <div className="p-card__body">
                <span className="p-card__brand">{p.brand}</span>
                <h3 className="p-card__title" onClick={() => navigate(`/product/${p.id}`)} style={{ cursor: 'pointer' }}>
                  {p.title}
                </h3>
                <div className="p-card__price-row">
                  <span className="p-card__price">{formatPrice(p.price)}</span>
                  <span className="p-card__mrp">{formatPrice(p.originalPrice)}</span>
                  <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 12 }}>{p.discount}% off</span>
                </div>
                <span className="rating-pill" style={{ position: 'static', display: 'inline-flex', marginTop: 6, alignSelf: 'flex-start' }}>
                  {p.rating} <StarIcon size={10} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default Wishlist;
