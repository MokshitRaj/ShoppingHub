import React from 'react';
import { useCart } from './CartContext';
import { useNavigate } from 'react-router-dom';

function Cart() {
  const { cartItems, removeFromCart, updateQty, totalPrice } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ fontSize: '60px' }}>🛒</div>
        <h3 style={{ marginTop: '20px', color: '#333' }}>Your cart is empty</h3>
        <p style={{ color: '#888' }}>Add some products to continue shopping</p>
        <button
          onClick={() => navigate('/')}
          className="btn btn-primary"
          style={{ marginTop: '10px' }}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px 40px', backgroundColor: '#f5f5f5', minHeight: '100%', flex: 1 }}>
      <h4 style={{ marginBottom: '20px', fontWeight: 'bold' }}>🛒 Your Cart ({cartItems.length} items)</h4>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {/* Cart Items */}
        <div style={{ flex: 2, minWidth: '300px' }}>
          {cartItems.map(item => (
            <div key={item.id} style={{
              backgroundColor: '#fff',
              borderRadius: '10px',
              padding: '20px',
              marginBottom: '15px',
              display: 'flex',
              gap: '20px',
              alignItems: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
              {/* Product Info */}
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 'bold', margin: 0 }}>{item.title}</p>
                <p style={{ color: '#888', fontSize: '13px', margin: '4px 0' }}>{item.brand}</p>
                <p style={{ color: '#3c81c5', fontWeight: 'bold', margin: '4px 0' }}>₹{item.price}</p>
              </div>

              {/* Quantity Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  onClick={() => updateQty(item.id, item.qty - 1)}
                  style={{ width: '30px', height: '30px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#f5f5f5' }}>
                  −
                </button>
                <span style={{ fontWeight: 'bold' }}>{item.qty}</span>
                <button
                  onClick={() => updateQty(item.id, item.qty + 1)}
                  style={{ width: '30px', height: '30px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#f5f5f5' }}>
                  +
                </button>
              </div>

              {/* Item Total */}
              <p style={{ fontWeight: 'bold', minWidth: '80px', textAlign: 'right' }}>
                ₹{item.price * item.qty}
              </p>

              {/* Remove */}
              <button
                onClick={() => removeFromCart(item.id)}
                style={{ background: 'none', border: 'none', color: 'red', fontSize: '18px', cursor: 'pointer' }}>
                🗑️
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div style={{
          flex: 1,
          minWidth: '250px',
          backgroundColor: '#fff',
          borderRadius: '10px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          height: 'fit-content'
        }}>
          <h5 style={{ fontWeight: 'bold', marginBottom: '15px' }}>Order Summary</h5>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#888' }}>Total Items</span>
            <span>{cartItems.reduce((sum, item) => sum + item.qty, 0)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#888' }}>Delivery</span>
            <span style={{ color: 'green' }}>Free</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
            <span>Total</span>
            <span>₹{totalPrice}</span>
          </div>
          <button
            className="btn btn-warning"
            style={{ width: '100%', marginTop: '15px', fontWeight: 'bold', padding: '12px' }}>
            Proceed to Checkout
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn btn-outline-secondary"
            style={{ width: '100%', marginTop: '10px' }}>
            Continue Shopping
          </button>
          <button
            className="btn btn-info"
            onClick={() => navigate('/order-status')}
            style={{ marginBottom: '10px', width: '100%' }}>
            📋 View My Orders
            </button> 
        </div>
      </div>
    </div>
  );
}

export default Cart;