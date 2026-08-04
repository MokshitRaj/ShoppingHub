    import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function OrderStatus() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    // Get all orders from localStorage
    const savedOrders = JSON.parse(localStorage.getItem('orders')) || [];
    setOrders(savedOrders);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed':
        return '#4caf50'; // Green
      case 'Processing':
        return '#ff9800'; // Orange
      case 'Shipped':
        return '#2196f3'; // Blue
      case 'Delivered':
        return '#4caf50'; // Green
      case 'Cancelled':
        return '#f44336'; // Red
      default:
        return '#666';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Confirmed':
        return '✅';
      case 'Processing':
        return '⏳';
      case 'Shipped':
        return '📦';
      case 'Delivered':
        return '🎉';
      case 'Cancelled':
        return '❌';
      default:
        return '📋';
    }
  };

  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '100vh' }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ fontSize: '32px', color: '#333', marginBottom: '10px' }}>📋 Order Status</h1>
          <p style={{ fontSize: '16px', color: '#666' }}>Track all your orders and their current status</p>
        </div>

        {/* No Orders */}
        {orders.length === 0 ? (
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '10px',
            padding: '50px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ fontSize: '24px', color: '#666', marginBottom: '15px' }}>📭 No Orders Yet</h2>
            <p style={{ fontSize: '16px', color: '#999', marginBottom: '25px' }}>You haven't placed any orders yet</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/')}
              style={{ padding: '12px 30px', fontSize: '16px' }}
            >
              🛍️ Start Shopping
            </button>
          </div>
        ) : (
          <div>
            {/* Orders List */}
            {orders.map((order, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: '#fff',
                  borderRadius: '10px',
                  padding: '20px',
                  marginBottom: '20px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  border: `2px solid ${getStatusColor(order.status)}`
                }}
              >
                {/* Order Header */}
                <div
                  onClick={() => setExpandedOrder(expandedOrder === index ? null : index)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    padding: '15px 0',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 5px 0' }}>
                      Order #{order.orderId}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
                      Placed on {order.orderDate}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <p style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: getStatusColor(order.status),
                      margin: '0 0 5px 0'
                    }}>
                      {getStatusIcon(order.status)} {order.status}
                    </p>
                    <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
                      ₹{order.totalPrice}
                    </p>
                  </div>
                </div>

                {/* Order Details (Expanded) */}
                {expandedOrder === index && (
                  <div style={{ paddingTop: '15px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                      <div>
                        <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>PRODUCT</p>
                        <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.productName}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>QUANTITY</p>
                        <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.quantity}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>PRICE</p>
                        <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>₹{order.productPrice}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>PAYMENT METHOD</p>
                        <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>
                          {order.paymentMethod === 'credit_card' && '💳 Credit Card'}
                          {order.paymentMethod === 'debit_card' && '🏦 Debit Card'}
                          {order.paymentMethod === 'upi' && '📱 UPI'}
                          {order.paymentMethod === 'net_banking' && '🏛️ Net Banking'}
                        </p>
                      </div>
                    </div>

                    <hr style={{ margin: '15px 0' }} />

                    <div style={{ marginBottom: '20px' }}>
                      <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>DELIVERY ADDRESS</p>
                      <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.deliveryAddress}</p>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>ESTIMATED DELIVERY</p>
                      <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.estimatedDelivery}</p>
                    </div>

                    {/* Order Timeline */}
                    <div style={{ 
                      backgroundColor: '#f9f9f9', 
                      padding: '15px', 
                      borderRadius: '8px',
                      marginBottom: '20px'
                    }}>
                      <p style={{ fontSize: '12px', color: '#999', margin: '0 0 10px 0', fontWeight: 'bold' }}>ORDER TIMELINE</p>
                      <div>
                        <div style={{ display: 'flex', marginBottom: '15px' }}>
                          <div style={{ color: '#4caf50', fontSize: '16px', marginRight: '10px' }}>✅</div>
                          <div>
                            <p style={{ margin: 0, fontWeight: 'bold' }}>Order Confirmed</p>
                            <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>{order.orderDate} at {order.orderTime}</p>
                          </div>
                        </div>

                        {(order.status === 'Processing' || order.status === 'Shipped' || order.status === 'Delivered') && (
                          <div style={{ display: 'flex', marginBottom: '15px' }}>
                            <div style={{ color: '#ff9800', fontSize: '16px', marginRight: '10px' }}>⏳</div>
                            <div>
                              <p style={{ margin: 0, fontWeight: 'bold' }}>Processing</p>
                              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Your order is being prepared</p>
                            </div>
                          </div>
                        )}

                        {(order.status === 'Shipped' || order.status === 'Delivered') && (
                          <div style={{ display: 'flex', marginBottom: '15px' }}>
                            <div style={{ color: '#2196f3', fontSize: '16px', marginRight: '10px' }}>📦</div>
                            <div>
                              <p style={{ margin: 0, fontWeight: 'bold' }}>Shipped</p>
                              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Your order is on the way</p>
                            </div>
                          </div>
                        )}

                        {order.status === 'Delivered' && (
                          <div style={{ display: 'flex' }}>
                            <div style={{ color: '#4caf50', fontSize: '16px', marginRight: '10px' }}>🎉</div>
                            <div>
                              <p style={{ margin: 0, fontWeight: 'bold' }}>Delivered</p>
                              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Order delivered successfully</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {(order.status === 'Confirmed' || order.status === 'Processing' || order.status === 'Shipped') && (
                        <button
                          className="btn btn-warning"
                          onClick={() => navigate(`/returns/${order.orderId}`)}
                          style={{ flex: 1, padding: '10px' }}
                        >
                          🔄 Request Return
                        </button>
                      )}
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => navigate('/')}
                        style={{ flex: 1, padding: '10px' }}
                      >
                        🛍️ Continue Shopping
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Back Button */}
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <button
            className="btn btn-outline-primary"
            onClick={() => navigate(-1)}
            style={{ padding: '10px 30px' }}
          >
            ← Back
          </button>
        </div>
      </div>
    </main>
  );
}

export default OrderStatus;