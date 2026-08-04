import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function Returns() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState('');

  useEffect(() => {
    // Get order from localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const foundOrder = orders.find(o => o.orderId == parseInt(orderId));
    setOrder(foundOrder);
  }, [orderId]);

  const validateForm = () => {
    if (!returnReason) {
      setErrors('❌ Please select a reason for return');
      return false;
    }
    if (comments.length < 10) {
      setErrors('❌ Please provide at least 10 characters of explanation');
      return false;
    }
    return true;
  };

  const handleSubmitReturn = () => {
    setErrors('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    setTimeout(() => {
      // Create return request
      const returnRequest = {
        returnId: Math.floor(Math.random() * 1000000),
        orderId: orderId,
        productName: order.productName,
        reason: returnReason,
        comments: comments,
        requestDate: new Date().toLocaleDateString(),
        requestTime: new Date().toLocaleTimeString(),
        status: 'Requested',
        pickupDate: '3-5 business days'
      };

      // Save return request to localStorage
      const existingReturns = JSON.parse(localStorage.getItem('returns')) || [];
      existingReturns.push(returnRequest);
      localStorage.setItem('returns', JSON.stringify(existingReturns));

      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  if (!order) {
    return <h2 style={{ textAlign: 'center', padding: '40px' }}>Order not found!</h2>;
  }

  if (submitted) {
    return (
      <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '100vh' }}>
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '10px',
          padding: '40px',
          maxWidth: '600px',
          margin: '0 auto',
          textAlign: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
        }}>
          <div style={{
            backgroundColor: '#e8f5e9',
            color: '#2e7d32',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '30px',
            border: '2px solid #4caf50'
          }}>
            <h2 style={{ fontSize: '28px', margin: '0 0 10px 0' }}>✅ Return Request Submitted!</h2>
            <p style={{ fontSize: '16px', margin: 0 }}>We will review your request shortly</p>
          </div>

          <div style={{
            backgroundColor: '#f9f9f9',
            padding: '30px',
            borderRadius: '8px',
            marginBottom: '30px',
            border: '1px solid #ddd',
            textAlign: 'left'
          }}>
            <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>Return Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>Order ID</p>
                <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.orderId}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>Return Reason</p>
                <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{returnReason}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>Product</p>
                <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{order.productName}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>Return Amount</p>
                <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>₹{order.productPrice}</p>
              </div>
            </div>

            <hr style={{ margin: '20px 0' }} />

            <div>
              <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>Your Comments</p>
              <p style={{ fontSize: '16px', margin: 0 }}>{comments}</p>
            </div>
          </div>

          <div style={{
            backgroundColor: '#fff3cd',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '30px',
            border: '1px solid #ffc107'
          }}>
            <p style={{ margin: 0, fontSize: '14px' }}>
              ℹ️ <strong>Pickup:</strong> We will arrange pickup within {3} business days. Please keep the product ready.
            </p>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => navigate('/order-status')}
            style={{ width: '100%', padding: '12px', marginBottom: '10px', fontWeight: 'bold' }}
          >
            📋 View All Orders
          </button>

          <button
            className="btn btn-outline-secondary"
            onClick={() => navigate('/')}
            style={{ width: '100%', padding: '12px', fontWeight: 'bold' }}
          >
            🏠 Go to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '100vh' }}>
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '10px',
        padding: '40px',
        maxWidth: '700px',
        margin: '0 auto',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '28px' }}>🔄 Return Request</h2>

        {/* Product Info */}
        <div style={{
          backgroundColor: '#f9f9f9',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '30px',
          border: '1px solid #ddd'
        }}>
          <p style={{ fontSize: '12px', color: '#999', margin: '0 0 5px 0' }}>ORDER ID: {order.orderId}</p>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px 0' }}>{order.productName}</h3>
          <p style={{ fontSize: '16px', color: '#666', margin: 0 }}>Price: <strong>₹{order.productPrice}</strong></p>
        </div>

        {/* Error Message */}
        {errors && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid #ef5350'
          }}>
            {errors}
          </div>
        )}

        {/* Return Reason */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '10px', display: 'block', fontSize: '16px' }}>
            🤔 Why do you want to return? *
          </label>
          <select
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            className="form-control"
            style={{ padding: '12px', fontSize: '16px' }}
          >
            <option value="">-- Select a reason --</option>
            <option value="damaged">📦 Product Damaged</option>
            <option value="defective">⚠️ Product Defective</option>
            <option value="not_as_described">❌ Not as Described</option>
            <option value="changed_mind">🤷 Changed My Mind</option>
            <option value="wrong_item">🔄 Wrong Item Received</option>
            <option value="better_price">💰 Found Better Price</option>
            <option value="other">💭 Other</option>
          </select>
        </div>

        {/* Comments */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '10px', display: 'block', fontSize: '16px' }}>
            💬 Tell us more (at least 10 characters) *
          </label>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Please describe the issue in detail..."
            className="form-control"
            rows="5"
            style={{ padding: '12px', fontSize: '16px', fontFamily: 'Arial' }}
          />
          <small style={{ color: '#666' }}>{comments.length} characters</small>
        </div>

        {/* Info Box */}
        <div style={{
          backgroundColor: '#e3f2fd',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #2196f3'
        }}>
          <p style={{ margin: 0, fontSize: '14px' }}>
            ℹ️ <strong>Return Process:</strong> Once approved, we'll arrange pickup. Refund will be processed within 5-7 business days after item is received.
          </p>
        </div>

        {/* Buttons */}
        <button
          className="btn btn-success"
          disabled={loading}
          style={{
            width: '100%',
            padding: '16px',
            marginBottom: '10px',
            fontWeight: 'bold',
            fontSize: '16px',
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
          onClick={handleSubmitReturn}
        >
          {loading ? '⏳ Submitting...' : '✅ Submit Return Request'}
        </button>

        <button
          className="btn btn-outline-secondary"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            fontWeight: 'bold',
            fontSize: '16px',
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
          onClick={() => navigate('/order-status')}>
          ← Back to Orders
        </button>
      </div>
    </main>
  );
}

export default Returns;