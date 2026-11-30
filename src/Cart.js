import React from 'react';
import { useCart } from './CartContext';
import { useNavigate, Link } from 'react-router-dom';
import ProductMedia from './ProductMedia';
import { CartIcon, TrashIcon, ArrowRightIcon, CheckIcon } from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function Cart() {
  const { cartItems, removeFromCart, updateQty, totalPrice } = useCart();
  const navigate = useNavigate();

  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  if (cartItems.length === 0) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 900 }}>
          <div className="card-panel empty-state" style={{ marginTop: 24 }}>
            <div className="empty-icon"><CartIcon size={30} /></div>
            <h3>Your cart is empty</h3>
            <p>Add some products to continue shopping</p>
            <Link to="/" className="btn-brand">Continue Shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1200 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">Shopping Cart</span>
        </nav>

        <h1 className="page-title">Shopping Cart</h1>
        <p className="page-subtitle">{totalQty} item{totalQty > 1 ? 's' : ''} in your cart</p>

        <div className="cart-layout">
          {/* Cart items */}
          <div className="card-panel" style={{ overflow: 'hidden' }}>
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                <div onClick={() => navigate(`/product/${item.id}`)} style={{ cursor: 'pointer' }}>
                  <ProductMedia product={item} variant="thumb" />
                </div>

                <div className="cart-item__info">
                  <span className="cart-item__brand">{item.brand}</span>
                  <Link to={`/product/${item.id}`} className="cart-item__title">{item.title}</Link>
                  <span className="cart-item__price">{formatPrice(item.price)} each</span>
                </div>

                {/* Quantity */}
                <div className="qty" aria-label="Quantity">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty - 1)}
                    aria-label="Decrease quantity"
                  >−</button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty + 1)}
                    aria-label="Increase quantity"
                  >+</button>
                </div>

                {/* Line total */}
                <span className="cart-item__total">{formatPrice(item.price * item.qty)}</span>

                {/* Remove */}
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.title}`}
                >
                  <TrashIcon size={17} />
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="card-panel summary-panel">
            <h2 className="summary-title">Price Details</h2>

            <div className="summary-row">
              <span>Price ({totalQty} item{totalQty > 1 ? 's' : ''})</span>
              <span>{formatPrice(cartItems.reduce((s, i) => s + i.price * i.qty, 0))}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span className="free"><CheckIcon size={13} /> Free</span>
            </div>

            <div className="summary-total">
              <span>Total Payable</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>

            <div className="summary-cta">
              <button
                type="button"
                className="btn-accent btn-lg btn-block"
                onClick={() => navigate('/checkout/cart')}
              >
                Proceed to Checkout <ArrowRightIcon size={16} />
              </button>
              <button
                type="button"
                className="btn-outline btn-block"
                onClick={() => navigate('/')}
              >
                Continue Shopping
              </button>
              <button
                type="button"
                className="btn-ghost btn-block"
                onClick={() => navigate('/order-status')}
              >
                View My Orders
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;
