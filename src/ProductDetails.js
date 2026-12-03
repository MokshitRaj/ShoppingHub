import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ProductMedia, { categoryThemes } from './ProductMedia';
import { useCatalog } from './CatalogContext';
import { useCart } from './CartContext';
import { useWishlist } from './WishlistContext';
import { useToast } from './ToastContext';
import {
  StarIcon,
  TagIcon,
  CheckIcon,
  TruckIcon,
  ShieldIcon,
  MapPinIcon,
  HeartIcon,
} from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function ProductDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { products } = useCatalog();
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [pinOk, setPinOk] = useState(null);
  const { addToCart } = useCart();
  const { inWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  const product = products.find((p) => p.id === parseInt(id, 10));

  // Track recently viewed
  useEffect(() => {
    if (product) {
      try {
        const recent = JSON.parse(localStorage.getItem('sh_recent')) || [];
        const updated = [product.id, ...recent.filter((rid) => rid !== product.id)].slice(0, 10);
        localStorage.setItem('sh_recent', JSON.stringify(updated));
      } catch {
        /* ignore */
      }
    }
  }, [product]);

  const handleAddToCart = () => {
    addToCart(product);
    toast(`${product.title} added to cart`, { icon: 'cart' });
  };

  const handleWishlist = () => {
    const wasWished = inWishlist(product.id);
    toggleWishlist(product);
    toast(wasWished ? 'Removed from wishlist' : 'Saved to wishlist 💛', { icon: 'heart' });
  };

  if (!product) {
    return (
      <main className="page">
        <div className="container-page">
          <div className="card-panel empty-state">
            <h3>Product not found</h3>
            <p>The product you are looking for is unavailable.</p>
            <Link to="/" className="btn-brand">Continue Shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  const theme = categoryThemes[product.category] || categoryThemes.other;

  const checkPincode = () => {
    if (pincode.length === 6) {
      setPinOk(true);
      setPinMsg('Delivery available — arrives in 2–5 days');
    } else {
      setPinOk(false);
      setPinMsg('Please enter a valid 6-digit pincode');
    }
  };

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1200 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <Link to={`/category/${product.category}`}>{theme.label}</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">{product.title}</span>
        </nav>

        {/* Main product card */}
        <div className="card-panel pd-grid">
          <ProductMedia product={product} variant="detail" />

          <div>
            <span className="pd-brand">{product.brand}</span>
            <h1 className="pd-title">{product.title}</h1>

            <div className="pd-rating-row">
              <span className="rating-pill">{product.rating} <StarIcon size={10} /></span>
              <span className="pd-reviews">
                {Number(product.reviews).toLocaleString('en-IN')} ratings
              </span>
            </div>

            {/* Price */}
            <div className="pd-price-row">
              <span className="pd-price">{formatPrice(product.price)}</span>
              <span className="pd-mrp">{formatPrice(product.originalPrice)}</span>
              <span className="pd-off">{product.discount}% OFF</span>
            </div>
            <p className="pd-tax">Inclusive of all taxes</p>

            {/* Stock / delivery highlights */}
            <div className="pd-info-list">
              <div className="pd-info-item"><CheckIcon size={17} /> {product.stock}</div>
              <div className="pd-info-item"><TruckIcon size={17} /> {product.delivery}</div>
              <div className="pd-info-item"><ShieldIcon size={17} /> {product.warranty}</div>
            </div>

            {/* Offers */}
            <div className="offer-box">
              <div className="offer-box-title"><TagIcon size={15} /> Available offers</div>
              <ul className="offer-list">
                <li><TagIcon size={13} /> <span><b>Bank Offer</b> 10% off on HDFC Bank Credit Cards, up to ₹1,500 on orders of ₹5,000 and above</span></li>
                <li><TagIcon size={13} /> <span><b>UPI Offer</b> Flat ₹200 cashback on your first UPI transaction</span></li>
                <li><TagIcon size={13} /> <span><b>No Cost EMI</b> Available on select cards, from ₹{Math.max(199, Math.round(product.price / 12)).toLocaleString('en-IN')}/month</span></li>
              </ul>
            </div>

            {/* Pincode check */}
            <div>
              <label className="field-label" htmlFor="pincode">Check delivery</label>
              <div className="pincode-row">
                <input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  className="input"
                  placeholder="Enter 6-digit pincode"
                  value={pincode}
                  maxLength={6}
                  onChange={(e) => setPincode(e.target.value)}
                />
                <button type="button" className="btn-outline" onClick={checkPincode}>
                  <MapPinIcon size={15} /> Check
                </button>
              </div>
              {pinMsg && (
                <p className="field-hint" style={{ color: pinOk ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                  {pinOk ? '✓ ' : '✕ '}{pinMsg}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="pd-actions">
              <button
                type="button"
                className="btn-outline-accent btn-lg"
                onClick={handleAddToCart}
              >
                Add to Cart
              </button>
              <button
                type="button"
                className="btn-accent btn-lg"
                onClick={() => navigate(`/checkout/${product.id}`)}
              >
                Buy Now
              </button>
              <button
                type="button"
                className={`btn-wishlist${inWishlist(product.id) ? ' active' : ''}`}
                onClick={handleWishlist}
              >
                <HeartIcon filled={inWishlist(product.id)} size={17} />
                {inWishlist(product.id) ? 'Saved' : 'Wishlist'}
              </button>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card-panel section" style={{ marginTop: 18 }}>
          <div className="section-head" style={{ marginBottom: 10 }}>
            <h2 className="section-title">Product Description</h2>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-soft)', lineHeight: 1.8 }}>
            {product.description}
          </p>
        </div>

        {/* Features */}
        <div className="card-panel section" style={{ marginTop: 18 }}>
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2 className="section-title">Key Features</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            {product.features.map((f) => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5, color: 'var(--text-soft)' }}>
                <span style={{ color: 'var(--success)' }}><CheckIcon size={16} /></span> {f}
              </div>
            ))}
          </div>
        </div>

        {/* Specifications */}
        <div className="card-panel section" style={{ marginTop: 18 }}>
          <div className="section-head" style={{ marginBottom: 14 }}>
            <h2 className="section-title">Specifications</h2>
          </div>
          <div className="spec-grid">
            {[
              ['Brand', product.brand],
              ['Category', theme.label],
              ['Size', product.size],
              ['Color', product.color],
              ['Material', product.material],
              ['Rating', `${product.rating} / 5`],
              ['Reviews', Number(product.reviews).toLocaleString('en-IN')],
              ['Warranty', product.warranty],
              ['Delivery', product.delivery],
              ['Availability', product.stock],
            ].map(([label, value]) => (
              <div key={label}>
                <div className="spec-label">{label}</div>
                <div className="spec-value">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
