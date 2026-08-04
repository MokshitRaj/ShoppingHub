import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function OrderConfirmation() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    // Get order from localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const foundOrder = orders.find(o => o.orderId == parseInt(orderId));
    setOrder(foundOrder);
  }, [orderId]);

  if (!order) {
    return <h2 style={{ textAlign: 'center', padding: '40px' }}>Order not found!</h2>;
  }

  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '150vh' }}>
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '10px',
        padding: '30px',
        maxWidth: '800px',
        margin: '0 auto',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        {/* Success Message */}
        <div style={{
          backgroundColor: '#e8f5e9',
          color: '#2e7d32',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '30px',
          border: '2px solid #4caf50',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '28px', margin: '0 0 10px 0' }}>✅ Order Placed Successfully!</h2>
          <p style={{ fontSize: '16px', margin: 0 }}>Thank you for your purchase</p>
        </div>

        {/* Order Details */}
        <div style={{
          backgroundColor: '#f9f9f9',
          padding: '30px',
          borderRadius: '8px',
          marginBottom: '30px',
          border: '1px solid #ddd'
        }}>
          <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>📋 Order Details</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Order ID</p>
              <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{order.orderId}</p>
            </div>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Order Date</p>
              <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{order.orderDate}</p>
            </div>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Product</p>
              <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{order.productName}</p>
            </div>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Price</p>
              <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>₹{order.productPrice}</p>
            </div>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Quantity</p>
              <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{order.quantity}</p>
            </div>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Total Amount</p>
              <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#e01d16', margin: 0 }}>₹{order.totalPrice}</p>
            </div>
          </div>

          <hr style={{ margin: '20px 0' }} />

          <div style={{ marginBottom: '20px' }}>
            <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>📍 Delivery Address</p>
            <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.deliveryAddress}</p>
          </div>

          <hr style={{ margin: '20px 0' }} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>💳 Payment Method</p>
              <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>
                {order.paymentMethod === 'credit_card' && '💳 Credit Card'}
                {order.paymentMethod === 'debit_card' && '🏦 Debit Card'}
                {order.paymentMethod === 'upi' && '📱 UPI'}
                {order.paymentMethod === 'net_banking' && '🏛️ Net Banking'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Status</p>
              <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#2e7d32', margin: 0 }}>✅ {order.status}</p>
            </div>
          </div>

          <hr style={{ margin: '20px 0' }} />

          <div>
            <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>📦 Estimated Delivery</p>
            <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.estimatedDelivery}</p>
          </div>
        </div>

        {/* Info Box */}
        <div style={{
          backgroundColor: '#fff3cd',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '30px',
          border: '1px solid #ffc107'
        }}>
          <p style={{ margin: 0, fontSize: '14px' }}>
            ℹ️ <strong>Order Confirmation:</strong> A confirmation email will be sent to your registered email address.
          </p>
        </div>

        {/* Buttons */}
        <button
          className="btn btn-success"
          style={{ 
            width: '100%', 
            padding: '16px',
            marginBottom: '12px', 
            fontWeight: 'bold', 
            fontSize: '16px'
          }}
          onClick={() => navigate('/')}
        >
          🏠 Continue Shopping
        </button>

        <button
          className="btn btn-outline-secondary"
          style={{ 
            width: '100%', 
            padding: '16px',
            fontSize: '16px'
          }}
          onClick={() => navigate('/cart')}
        >
          📦 View Order History
        </button>
      </div>
    </main>
  );
}

export default OrderConfirmation;